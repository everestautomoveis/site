import 'server-only';
import { db } from './db/index.ts';
import { deleteObject } from './storage.ts';

/**
 * Vídeos verticais (9:16) por veículo. Independente do feed do Revenda Mais:
 * a associação usa o `vehicle_id` do feed, que é único e estável por anúncio.
 * Se o veículo sai do estoque, o vídeo deixa de ser exibido (a página do
 * veículo nem existe mais) e fica marcado como órfão no painel. Um novo
 * anúncio recebe outro `vehicle_id`, então nunca herda o vídeo de outro carro.
 */

export type VideoSource = 'upload' | 'url' | 'youtube';

export interface VehicleVideo {
  vehicleId: string;
  source: VideoSource;
  videoUrl: string;
  storageKey: string | null;
  posterUrl: string | null;
  posterKey: string | null;
  vehicleTitle: string | null;
  orphanedAt: string | null;
  updatedAt: string;
}

interface Row {
  vehicle_id: string;
  source: VideoSource;
  video_url: string;
  storage_key: string | null;
  poster_url: string | null;
  poster_key: string | null;
  vehicle_title: string | null;
  orphaned_at: string | Date | null;
  updated_at: string | Date;
}

const iso = (v: string | Date | null) => (v ? new Date(v).toISOString() : null);

function map(r: Row): VehicleVideo {
  return {
    vehicleId: r.vehicle_id,
    source: r.source,
    videoUrl: r.video_url,
    storageKey: r.storage_key,
    posterUrl: r.poster_url,
    posterKey: r.poster_key,
    vehicleTitle: r.vehicle_title,
    orphanedAt: iso(r.orphaned_at),
    updatedAt: iso(r.updated_at)!,
  };
}

export async function videosEnabled() {
  try {
    return (await db()) !== null;
  } catch {
    return false;
  }
}

/** Vídeo público de um veículo. Falhas de banco nunca derrubam a página. */
export async function getPublicVideo(vehicleId: string): Promise<VehicleVideo | null> {
  try {
    const d = await db();
    if (!d) return null;
    const rows = await d.query<Row>(
      `SELECT * FROM vehicle_videos WHERE vehicle_id = $1 AND orphaned_at IS NULL LIMIT 1`,
      [vehicleId],
    );
    return rows[0] ? map(rows[0]) : null;
  } catch (err) {
    console.warn('[videos] leitura indisponível', err);
    return null;
  }
}

export async function listVideos(): Promise<VehicleVideo[]> {
  const d = await db();
  if (!d) return [];
  const rows = await d.query<Row>(`SELECT * FROM vehicle_videos ORDER BY updated_at DESC`);
  return rows.map(map);
}

export async function getVideo(vehicleId: string) {
  const d = await db();
  if (!d) return null;
  const rows = await d.query<Row>(`SELECT * FROM vehicle_videos WHERE vehicle_id = $1`, [vehicleId]);
  return rows[0] ? map(rows[0]) : null;
}

export interface SaveVideoInput {
  vehicleId: string;
  vehicleTitle: string;
  source: VideoSource;
  videoUrl: string;
  storageKey?: string | null;
  posterUrl?: string | null;
  posterKey?: string | null;
  keepPoster?: boolean;
}

/** Cria ou substitui o vídeo. Remove do armazenamento os arquivos substituídos. */
export async function saveVideo(input: SaveVideoInput) {
  const d = await db();
  if (!d) throw new Error('Banco de dados não configurado');
  const previous = await getVideo(input.vehicleId);
  const posterUrl = input.keepPoster ? previous?.posterUrl ?? null : input.posterUrl ?? null;
  const posterKey = input.keepPoster ? previous?.posterKey ?? null : input.posterKey ?? null;

  await d.query(
    `INSERT INTO vehicle_videos (vehicle_id, source, video_url, storage_key, poster_url, poster_key, vehicle_title, orphaned_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NULL, now())
     ON CONFLICT (vehicle_id) DO UPDATE SET
       source = EXCLUDED.source, video_url = EXCLUDED.video_url, storage_key = EXCLUDED.storage_key,
       poster_url = EXCLUDED.poster_url, poster_key = EXCLUDED.poster_key,
       vehicle_title = EXCLUDED.vehicle_title, orphaned_at = NULL, updated_at = now()`,
    [input.vehicleId, input.source, input.videoUrl, input.storageKey ?? null, posterUrl, posterKey, input.vehicleTitle],
  );

  if (previous?.storageKey && previous.storageKey !== input.storageKey) await deleteObject(previous.storageKey);
  if (previous?.posterKey && previous.posterKey !== posterKey) await deleteObject(previous.posterKey);
}

export async function removePoster(vehicleId: string) {
  const d = await db();
  if (!d) return;
  const previous = await getVideo(vehicleId);
  await d.query(`UPDATE vehicle_videos SET poster_url = NULL, poster_key = NULL, updated_at = now() WHERE vehicle_id = $1`, [vehicleId]);
  await deleteObject(previous?.posterKey);
}

export async function deleteVideo(vehicleId: string) {
  const d = await db();
  if (!d) return;
  const previous = await getVideo(vehicleId);
  await d.query(`DELETE FROM vehicle_videos WHERE vehicle_id = $1`, [vehicleId]);
  await deleteObject(previous?.storageKey);
  await deleteObject(previous?.posterKey);
}

/** Exclui definitivamente vídeos órfãos há mais de N dias (padrão 30). */
export async function purgeOrphans(days = Number(process.env.VIDEO_ORPHAN_RETENTION_DAYS ?? 30)) {
  const d = await db();
  if (!d || days <= 0) return 0;
  const rows = await d.query<Row>(
    `SELECT * FROM vehicle_videos WHERE orphaned_at IS NOT NULL AND orphaned_at < now() - ($1 || ' days')::interval`,
    [String(days)],
  );
  for (const r of rows) await deleteVideo(r.vehicle_id);
  return rows.length;
}

/* ---------- URLs externas ---------- */

export function parseYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2] || null;
      return u.searchParams.get('v');
    }
  } catch {
    /* não é URL */
  }
  return null;
}

/** Valida a URL informada no painel e identifica o tipo. */
export function classifyVideoUrl(input: string): { source: VideoSource; url: string } | { error: string } {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return { error: 'Informe uma URL completa, começando com https://' };
  }
  if (u.protocol !== 'https:') return { error: 'Use um endereço seguro (https://)' };
  const yt = parseYouTubeId(u.toString());
  if (yt) {
    if (!/^[\w-]{6,20}$/.test(yt)) return { error: 'Link do YouTube inválido' };
    return { source: 'youtube', url: `https://www.youtube.com/shorts/${yt}` };
  }
  if (/instagram\.com|tiktok\.com|facebook\.com/.test(u.hostname)) {
    return {
      error: 'Links de Instagram, TikTok e Facebook não podem ser reproduzidos fora dessas redes. Envie o arquivo MP4 ou use um link direto do vídeo.',
    };
  }
  if (!/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) {
    return { error: 'A URL precisa apontar diretamente para um arquivo de vídeo (.mp4) ou ser um link do YouTube' };
  }
  return { source: 'url', url: u.toString() };
}
