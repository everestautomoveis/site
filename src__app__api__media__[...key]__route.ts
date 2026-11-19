import { Readable } from 'node:stream';
import { type NextRequest } from 'next/server';
import { isValidKey, localFileInfo, localStream, storageDriver } from '@/lib/storage';

export const runtime = 'nodejs';

const TYPES: Record<string, string> = { mp4: 'video/mp4', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Serve arquivos do armazenamento local, com suporte a Range (necessário para vídeo no iPhone). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  if (storageDriver() !== 'local') return new Response('Not found', { status: 404 });
  const key = (await params).key.join('/');
  if (!isValidKey(key)) return new Response('Not found', { status: 404 });

  let info;
  try {
    info = await localFileInfo(key);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  const type = TYPES[key.split('.').pop() ?? ''] ?? 'application/octet-stream';
  const headers: Record<string, string> = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
  };

  const range = req.headers.get('range');
  if (range) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    let start = m && m[1] ? Number(m[1]) : 0;
    let end = m && m[2] ? Number(m[2]) : info.size - 1;
    if (m && !m[1] && m[2]) {
      start = info.size - Number(m[2]);
      end = info.size - 1;
    }
    if (start >= info.size || end >= info.size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${info.size}` } });
    }
    const stream = Readable.toWeb(localStream(info.file, start, end)) as ReadableStream;
    return new Response(stream, {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${info.size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  const stream = Readable.toWeb(localStream(info.file)) as ReadableStream;
  return new Response(stream, { headers: { ...headers, 'Content-Length': String(info.size) } });
}
