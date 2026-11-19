import 'server-only';
import { createHash } from 'node:crypto';
import { db } from '../db/index.ts';
import { parseFeed, type ParsedFeed } from './normalize.ts';
import type { RawVehicle, StockResult, Vehicle } from './types.ts';

/**
 * Sincronização do estoque com o Revenda Mais.
 *
 * - O Revenda Mais regera o JSON cerca de uma vez por hora. O site consulta o
 *   arquivo no máximo a cada STOCK_CACHE_SECONDS (padrão 1800 s), então uma
 *   alteração aparece em até ~1h30 no pior caso, ou logo após o cron de sync.
 * - A consulta acontece no servidor, então CORS do navegador não interfere.
 * - Publicação: o site exibe exatamente o que o feed traz. A regra de quem entra
 *   no JSON (Preço Web, dados obrigatórios e coluna SITE no Integrador) é do
 *   Revenda Mais; não existe segunda regra aqui.
 * - Remoção: veículo que sai do feed some da listagem na próxima sync bem-sucedida.
 * - Falha: mantém a última versão válida (memória e banco) e tenta de novo depois.
 */

const FEED_URL =
  process.env.REVENDAMAIS_FEED_URL?.trim() ||
  'https://app.revendamais.com.br/application/index.php/apiGeneratorXml/generator/appdaloja/bcfc317abd78d9a99c2f131fd3df3e4b4143.json';

const TTL_MS = Math.max(60, Number(process.env.STOCK_CACHE_SECONDS ?? 1800)) * 1000;
const RETRY_MS = Math.max(30, Number(process.env.STOCK_RETRY_SECONDS ?? 300)) * 1000;
const TIMEOUT_MS = Number(process.env.STOCK_FEED_TIMEOUT_MS ?? 15000);
const ACCEPT_EMPTY = process.env.STOCK_ACCEPT_EMPTY === 'true';
const NEW_BADGE_DAYS = Number(process.env.STOCK_NEW_BADGE_DAYS ?? 7);
const KEEP_SNAPSHOTS = 10;

interface CacheEntry {
  vehicles: Vehicle[];
  rejected: number;
  feedDate: string | null;
  syncedAt: string | null;
  hash: string | null;
  checkedAt: number;
  nextCheckAt: number;
  status: StockResult['status'];
  error?: string;
  newIds: Set<string>;
}

const g = globalThis as unknown as { __everestStock?: CacheEntry; __everestStockInflight?: Promise<CacheEntry> };

function hashVehicles(raw: RawVehicle[]) {
  // "date" muda a cada geração do arquivo; não representa alteração no veículo
  const stable = raw.map(({ date: _d, ...rest }) => rest);
  return createHash('sha256').update(JSON.stringify(stable)).digest('hex');
}

function log(level: 'info' | 'warn' | 'error', msg: string, extra?: unknown) {
  const line = `[estoque] ${msg}`;
  if (level === 'error') console.error(line, extra ?? '');
  else if (level === 'warn') console.warn(line, extra ?? '');
  else if (process.env.NODE_ENV !== 'test') console.info(line, extra ?? '');
}

async function downloadFeed(force: boolean): Promise<{ raw: RawVehicle[]; parsed: ParsedFeed }> {
  // Sem "force", usa o cache de dados do Next (compartilhado entre instâncias) com
  // o mesmo intervalo; assim as páginas continuam estáticas com revalidação (ISR).
  const res = await fetch(FEED_URL, {
    ...(force ? { cache: 'no-store' as const } : { next: { revalidate: TTL_MS / 1000, tags: ['revendamais-feed'] } }),
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { accept: 'application/json', 'user-agent': 'EverestAutomoveis-Site/1.0' },
  });
  if (!res.ok) throw new Error(`Feed respondeu HTTP ${res.status}`);
  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Feed não retornou JSON válido');
  }
  const parsed = parseFeed(data);
  const raw = ((data as { vehicles: RawVehicle[] }).vehicles ?? []).filter(
    (r) => r && typeof r === 'object',
  );
  return { raw, parsed };
}

/* ---------- Banco: snapshot e controle ---------- */

async function loadLatestSnapshot(): Promise<CacheEntry | null> {
  try {
    const d = await db();
    if (!d) return null;
    const rows = await d.query<{ fetched_at: string | Date; feed_date: string | null; content_hash: string; payload: unknown }>(
      `SELECT fetched_at, feed_date, content_hash, payload FROM stock_snapshots ORDER BY fetched_at DESC LIMIT 1`,
    );
    if (!rows[0]) return null;
    const payload = typeof rows[0].payload === 'string' ? JSON.parse(rows[0].payload) : rows[0].payload;
    const parsed = parseFeed(payload);
    const state = await d.query<{ last_success: string | Date | null }>(`SELECT last_success FROM stock_state WHERE id = 1`);
    return {
      vehicles: parsed.vehicles,
      rejected: parsed.rejected.length,
      feedDate: rows[0].feed_date,
      syncedAt: toIso(state[0]?.last_success ?? rows[0].fetched_at),
      hash: rows[0].content_hash,
      checkedAt: Date.now(),
      nextCheckAt: Date.now(),
      status: 'stale',
      newIds: await loadNewIds(parsed.vehicles.map((v) => v.id)),
    };
  } catch (err) {
    log('warn', 'Não foi possível ler o snapshot do banco', err);
    return null;
  }
}

function toIso(v: string | Date | null | undefined) {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

async function readState() {
  try {
    const d = await db();
    if (!d) return null;
    const rows = await d.query<{ last_check: string | Date | null; last_success: string | Date | null }>(
      `SELECT last_check, last_success FROM stock_state WHERE id = 1`,
    );
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

async function persistSuccess(raw: RawVehicle[], feedDate: string | null, hash: string, ids: string[]) {
  const d = await db();
  if (!d) return;
  const last = await d.query<{ content_hash: string }>(
    `SELECT content_hash FROM stock_snapshots ORDER BY fetched_at DESC LIMIT 1`,
  );
  if (last[0]?.content_hash !== hash) {
    await d.query(
      `INSERT INTO stock_snapshots (feed_date, content_hash, vehicle_count, payload) VALUES ($1, $2, $3, $4)`,
      [feedDate, hash, raw.length, JSON.stringify({ file_date: feedDate, vehicles: raw })],
    );
    await d.query(
      `DELETE FROM stock_snapshots WHERE id NOT IN (SELECT id FROM stock_snapshots ORDER BY fetched_at DESC LIMIT ${KEEP_SNAPSHOTS})`,
    );
  }
  await d.query(
    `INSERT INTO stock_state (id, last_check, last_success, last_error) VALUES (1, now(), now(), NULL)
     ON CONFLICT (id) DO UPDATE SET last_check = now(), last_success = now(), last_error = NULL`,
  );

  // Registro de primeira aparição (regra real para a etiqueta "Novidade").
  // Na primeira sincronização tudo entra como base, sem etiqueta.
  const count = await d.query<{ n: string | number }>(`SELECT count(*) AS n FROM vehicle_seen`);
  const baseline = Number(count[0]?.n ?? 0) === 0;
  for (const id of ids) {
    await d.query(
      `INSERT INTO vehicle_seen (vehicle_id, baseline) VALUES ($1, $2) ON CONFLICT (vehicle_id) DO NOTHING`,
      [id, baseline],
    );
  }

  // Vídeos de veículos que saíram do feed deixam de ser públicos (ficam marcados)
  await d.query(
    `UPDATE vehicle_videos SET orphaned_at = now() WHERE orphaned_at IS NULL AND NOT (vehicle_id = ANY($1::text[]))`,
    [ids],
  );
  await d.query(
    `UPDATE vehicle_videos SET orphaned_at = NULL WHERE orphaned_at IS NOT NULL AND vehicle_id = ANY($1::text[])`,
    [ids],
  );
}

async function persistFailure(message: string) {
  try {
    const d = await db();
    if (!d) return;
    await d.query(
      `INSERT INTO stock_state (id, last_check, last_error) VALUES (1, now(), $1)
       ON CONFLICT (id) DO UPDATE SET last_check = now(), last_error = $1`,
      [message.slice(0, 500)],
    );
  } catch {
    /* sem banco, segue com a memória */
  }
}

async function loadNewIds(ids: string[]): Promise<Set<string>> {
  if (NEW_BADGE_DAYS <= 0 || ids.length === 0) return new Set();
  try {
    const d = await db();
    if (!d) return new Set();
    const rows = await d.query<{ vehicle_id: string }>(
      `SELECT vehicle_id FROM vehicle_seen
        WHERE baseline = false AND first_seen_at > now() - ($1 || ' days')::interval
          AND vehicle_id = ANY($2::text[])`,
      [String(NEW_BADGE_DAYS), ids],
    );
    return new Set(rows.map((r) => r.vehicle_id));
  } catch {
    return new Set();
  }
}

/* ---------- Sincronização ---------- */

async function sync(previous: CacheEntry | undefined, force = false): Promise<CacheEntry> {
  const startedAt = Date.now();
  try {
    const { raw, parsed } = await downloadFeed(force);
    if (parsed.vehicles.length === 0 && !ACCEPT_EMPTY && (previous?.vehicles.length ?? 0) > 0) {
      throw new Error('Feed retornou zero veículos; mantendo a última versão válida (STOCK_ACCEPT_EMPTY=false)');
    }
    if (parsed.rejected.length) log('warn', `${parsed.rejected.length} veículo(s) ignorado(s) por dados incompletos`, parsed.rejected);

    const hash = hashVehicles(raw);
    const ids = parsed.vehicles.map((v) => v.id);
    try {
      await persistSuccess(raw, parsed.feedDate, hash, ids);
    } catch (err) {
      log('warn', 'Sync ok, mas não foi possível gravar no banco', err);
    }
    log('info', `Sync concluída: ${parsed.vehicles.length} veículos em ${Date.now() - startedAt} ms`);
    return {
      vehicles: parsed.vehicles,
      rejected: parsed.rejected.length,
      feedDate: parsed.feedDate,
      syncedAt: new Date().toISOString(),
      hash,
      checkedAt: Date.now(),
      nextCheckAt: Date.now() + TTL_MS,
      status: 'fresh',
      newIds: await loadNewIds(ids),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log('error', `Falha ao consultar o feed: ${message}`);
    await persistFailure(message);
    const fallback = previous?.vehicles.length ? previous : await loadLatestSnapshot();
    if (fallback) {
      return { ...fallback, status: 'stale', error: message, checkedAt: Date.now(), nextCheckAt: Date.now() + RETRY_MS };
    }
    return {
      vehicles: [],
      rejected: 0,
      feedDate: null,
      syncedAt: null,
      hash: null,
      checkedAt: Date.now(),
      nextCheckAt: Date.now() + Math.min(RETRY_MS, 60_000),
      status: 'unavailable',
      error: message,
      newIds: new Set(),
    };
  }
}

function toResult(e: CacheEntry): StockResult {
  return {
    vehicles: e.vehicles,
    status: e.status,
    syncedAt: e.syncedAt,
    feedDate: e.feedDate,
    rejected: e.rejected,
    error: e.error,
    newIds: e.newIds,
  };
}

export async function getStock(options: { force?: boolean } = {}): Promise<StockResult> {
  const mem = g.__everestStock;
  const now = Date.now();
  if (!options.force && mem && now < mem.nextCheckAt) return toResult(mem);

  // Outra instância do servidor já sincronizou há pouco? Usa o snapshot do banco.
  if (!options.force && (!mem || mem.status === 'fresh')) {
    const state = await readState();
    const lastSuccess = state?.last_success ? new Date(state.last_success).getTime() : 0;
    if (lastSuccess && now - lastSuccess < TTL_MS) {
      const snap = mem && mem.syncedAt && new Date(mem.syncedAt).getTime() >= lastSuccess ? mem : await loadLatestSnapshot();
      if (snap) {
        g.__everestStock = { ...snap, status: 'fresh', syncedAt: new Date(lastSuccess).toISOString(), nextCheckAt: lastSuccess + TTL_MS };
        return toResult(g.__everestStock);
      }
    }
  }

  if (!g.__everestStockInflight) {
    g.__everestStockInflight = sync(mem, options.force).finally(() => {
      g.__everestStockInflight = undefined;
    });
  }
  const entry = await g.__everestStockInflight;
  g.__everestStock = entry;
  return toResult(entry);
}

export async function getVehicleById(id: string) {
  const stock = await getStock();
  return { stock, vehicle: stock.vehicles.find((v) => v.id === id) ?? null };
}

export function stockHealth() {
  const mem = g.__everestStock;
  return mem
    ? { status: mem.status, vehicles: mem.vehicles.length, syncedAt: mem.syncedAt, feedDate: mem.feedDate, error: mem.error ?? null, rejected: mem.rejected }
    : { status: 'not-loaded' as const };
}
