import 'server-only';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

/**
 * Armazenamento persistente dos vídeos enviados pelo painel.
 *
 * STORAGE_DRIVER:
 *  - "s3"    → qualquer serviço compatível com S3 (AWS S3, Cloudflare R2, Backblaze B2).
 *              O navegador envia o arquivo direto para o bucket (URL pré-assinada).
 *  - "local" → pasta no disco do servidor (VPS). Servido por /api/media com suporte a Range.
 *  - vazio   → upload desativado; o painel aceita apenas URL de vídeo.
 */

export type StorageDriver = 's3' | 'local' | 'none';

export function storageDriver(): StorageDriver {
  const d = (process.env.STORAGE_DRIVER ?? '').trim().toLowerCase();
  if (d === 's3' && process.env.S3_BUCKET) return 's3';
  if (d === 'local') return 'local';
  return 'none';
}

export const MAX_VIDEO_MB = Number(process.env.VIDEO_MAX_MB ?? 200);
export const MAX_POSTER_MB = 8;

export type UploadKind = 'video' | 'poster';

export const ALLOWED_TYPES: Record<UploadKind, Record<string, string>> = {
  video: { 'video/mp4': 'mp4' },
  poster: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' },
};

export function newKey(vehicleId: string, kind: UploadKind, contentType: string) {
  const ext = ALLOWED_TYPES[kind][contentType];
  if (!ext) throw new Error('Tipo de arquivo não permitido');
  const safeId = vehicleId.replace(/[^\w-]/g, '');
  return `veiculos/${safeId}/${kind}-${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
}

export function isValidKey(key: string) {
  return /^veiculos\/[\w-]+\/(video|poster)-\d+-[a-f0-9]{8}\.(mp4|jpg|png|webp)$/.test(key);
}

/* ---------- Local ---------- */

function localRoot() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_LOCAL_DIR || './storage');
}

export function localPath(key: string) {
  if (!isValidKey(key)) throw new Error('Chave inválida');
  return path.join(localRoot(), key);
}

export async function saveLocal(key: string, body: ReadableStream<Uint8Array>, maxBytes: number) {
  const file = localPath(key);
  await mkdir(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  const out = createWriteStream(/*turbopackIgnore: true*/ file);
  let total = 0;
  const reader = body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) throw new Error('Arquivo maior que o limite permitido');
      if (!out.write(value)) await new Promise((r) => out.once('drain', r));
    }
    await new Promise<void>((resolve, reject) => out.end((err?: Error | null) => (err ? reject(err) : resolve())));
  } catch (err) {
    out.destroy();
    await unlink(/*turbopackIgnore: true*/ file).catch(() => {});
    throw err;
  }
  return total;
}

export async function localFileInfo(key: string) {
  const file = localPath(key);
  const s = await stat(/*turbopackIgnore: true*/ file);
  return { file, size: s.size };
}

export function localStream(file: string, start?: number, end?: number) {
  return createReadStream(/*turbopackIgnore: true*/ file, { start, end });
}

/* ---------- S3 ---------- */

async function s3() {
  const { S3Client } = await import('@aws-sdk/client-s3');
  return new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
    },
  });
}

export async function presignUpload(key: string, contentType: string) {
  const { PutObjectCommand } = await import('@aws-sdk/client-s3');
  const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
  const client = await s3();
  const cmd = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000, immutable',
  });
  return getSignedUrl(client, cmd, { expiresIn: 900 });
}

export async function s3ObjectSize(key: string) {
  const { HeadObjectCommand } = await import('@aws-sdk/client-s3');
  const client = await s3();
  const r = await client.send(new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
  return { size: r.ContentLength ?? 0, type: r.ContentType ?? '' };
}

/* ---------- Comum ---------- */

export function publicUrl(key: string) {
  if (storageDriver() === 's3') {
    const base = (process.env.S3_PUBLIC_BASE_URL ?? '').replace(/\/$/, '');
    return `${base}/${key}`;
  }
  return `/api/media/${key}`;
}

export async function deleteObject(key: string | null | undefined) {
  if (!key || !isValidKey(key)) return;
  try {
    if (storageDriver() === 's3') {
      const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
      const client = await s3();
      await client.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
    } else {
      await unlink(/*turbopackIgnore: true*/ localPath(key));
    }
  } catch (err) {
    console.warn('[storage] não foi possível remover', key, err);
  }
}
