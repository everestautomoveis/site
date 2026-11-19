import 'server-only';

/**
 * Banco de dados independente do Revenda Mais.
 *
 * DATABASE_URL:
 *  - postgres://...  → PostgreSQL (Neon, Supabase, Railway, VPS). Recomendado em produção.
 *  - pglite:./data/pglite → PostgreSQL embarcado em arquivo (desenvolvimento ou VPS
 *    com disco persistente). Não use em hospedagem serverless sem disco.
 *
 * Sem DATABASE_URL, o site continua funcionando: vídeos ficam desativados e a
 * última versão válida do estoque é mantida apenas em memória.
 */

type Row = Record<string, unknown>;
interface Driver {
  query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
}

let driverPromise: Promise<Driver> | null = null;

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

async function createDriver(): Promise<Driver> {
  const url = process.env.DATABASE_URL!.trim();
  if (url.startsWith('pglite:')) {
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = url.slice('pglite:'.length) || './data/pglite';
    if (dir !== 'memory') {
      const { mkdirSync } = await import('node:fs');
      mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    }
    const db = await PGlite.create(dir === 'memory' ? undefined : dir);
    return {
      async query<T>(sql: string, params: unknown[] = []) {
        const r = await db.query<T>(sql, params as never[]);
        return r.rows;
      },
    };
  }
  const { default: postgres } = await import('postgres');
  const sql = postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    idle_timeout: 20,
    prepare: !/pgbouncer=true|pooler/.test(url),
  });
  return {
    async query<T>(text: string, params: unknown[] = []) {
      return (await sql.unsafe(text, params as never[])) as unknown as T[];
    },
  };
}

const MIGRATIONS = [
  `CREATE TABLE IF NOT EXISTS vehicle_videos (
     vehicle_id    TEXT PRIMARY KEY,
     source        TEXT NOT NULL CHECK (source IN ('upload', 'url', 'youtube')),
     video_url     TEXT NOT NULL,
     storage_key   TEXT,
     poster_url    TEXT,
     poster_key    TEXT,
     vehicle_title TEXT,
     orphaned_at   TIMESTAMPTZ,
     created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS stock_snapshots (
     id            SERIAL PRIMARY KEY,
     fetched_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
     feed_date     TEXT,
     content_hash  TEXT NOT NULL,
     vehicle_count INTEGER NOT NULL,
     payload       JSONB NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS stock_snapshots_fetched_idx ON stock_snapshots (fetched_at DESC)`,
  `CREATE TABLE IF NOT EXISTS stock_state (
     id           INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
     last_check   TIMESTAMPTZ,
     last_success TIMESTAMPTZ,
     last_error   TEXT
   )`,
  `CREATE TABLE IF NOT EXISTS vehicle_seen (
     vehicle_id    TEXT PRIMARY KEY,
     first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     baseline      BOOLEAN NOT NULL DEFAULT false
   )`,
];

export async function db(): Promise<Driver | null> {
  if (!isDatabaseConfigured()) return null;
  // Durante o build vários processos rodam em paralelo; o banco só é usado em execução.
  if (process.env.NEXT_PHASE === 'phase-production-build') return null;
  if (!driverPromise) {
    driverPromise = (async () => {
      const d = await createDriver();
      for (const m of MIGRATIONS) await d.query(m);
      return d;
    })().catch((err) => {
      driverPromise = null;
      throw err;
    });
  }
  return driverPromise;
}
