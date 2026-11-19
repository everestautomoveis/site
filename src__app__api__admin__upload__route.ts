import { NextResponse, type NextRequest } from 'next/server';
import { getAdmin } from '@/lib/auth-server';
import { ALLOWED_TYPES, MAX_POSTER_MB, MAX_VIDEO_MB, newKey, saveLocal, storageDriver, localPath, type UploadKind } from '@/lib/storage';
import { open } from 'node:fs/promises';

export const runtime = 'nodejs';
export const maxDuration = 300;

/** Upload para armazenamento local (VPS). Corpo da requisição = arquivo bruto. */
export async function POST(req: NextRequest) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  if (storageDriver() !== 'local') return NextResponse.json({ error: 'Upload local desativado' }, { status: 400 });

  const vehicleId = req.nextUrl.searchParams.get('vehicleId') ?? '';
  const kind = (req.nextUrl.searchParams.get('kind') ?? 'video') as UploadKind;
  const type = (req.headers.get('content-type') ?? '').split(';')[0].trim();
  if (!/^[\w-]{1,40}$/.test(vehicleId)) return NextResponse.json({ error: 'Veículo inválido' }, { status: 400 });
  if (!ALLOWED_TYPES[kind]?.[type]) {
    return NextResponse.json({ error: kind === 'video' ? 'Envie um arquivo MP4' : 'Envie uma imagem JPG, PNG ou WebP' }, { status: 415 });
  }
  const max = (kind === 'video' ? MAX_VIDEO_MB : MAX_POSTER_MB) * 1024 * 1024;
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > max) return NextResponse.json({ error: 'Arquivo maior que o limite permitido' }, { status: 413 });
  if (!req.body) return NextResponse.json({ error: 'Arquivo vazio' }, { status: 400 });

  const key = newKey(vehicleId, kind, type);
  try {
    await saveLocal(key, req.body, max);
    if (kind === 'video') {
      // Confere a assinatura do MP4 ("ftyp" nos bytes 4 a 8)
      const fh = await open(localPath(key), 'r');
      const buf = Buffer.alloc(12);
      await fh.read(buf, 0, 12, 0);
      await fh.close();
      if (buf.subarray(4, 8).toString('ascii') !== 'ftyp') {
        const { deleteObject } = await import('@/lib/storage');
        await deleteObject(key);
        return NextResponse.json({ error: 'O arquivo não parece ser um MP4 válido' }, { status: 415 });
      }
    }
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Falha no upload' }, { status: 400 });
  }
  return NextResponse.json({ key });
}
