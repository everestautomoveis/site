import { NextResponse, type NextRequest } from 'next/server';
import { getAdmin } from '@/lib/auth-server';
import { ALLOWED_TYPES, MAX_POSTER_MB, MAX_VIDEO_MB, newKey, presignUpload, storageDriver, type UploadKind } from '@/lib/storage';

export const runtime = 'nodejs';

/** URL pré-assinada para envio direto ao bucket S3/R2 (sem passar pelo servidor). */
export async function POST(req: NextRequest) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  if (storageDriver() !== 's3') return NextResponse.json({ error: 'Armazenamento S3 não configurado' }, { status: 400 });
  const body = (await req.json().catch(() => ({}))) as { vehicleId?: string; kind?: UploadKind; type?: string; size?: number };
  const kind = body.kind === 'poster' ? 'poster' : 'video';
  if (!body.vehicleId || !/^[\w-]{1,40}$/.test(body.vehicleId)) return NextResponse.json({ error: 'Veículo inválido' }, { status: 400 });
  if (!body.type || !ALLOWED_TYPES[kind][body.type]) {
    return NextResponse.json({ error: kind === 'video' ? 'Envie um arquivo MP4' : 'Envie uma imagem JPG, PNG ou WebP' }, { status: 415 });
  }
  const max = (kind === 'video' ? MAX_VIDEO_MB : MAX_POSTER_MB) * 1024 * 1024;
  if (!body.size || body.size > max) return NextResponse.json({ error: 'Arquivo maior que o limite permitido' }, { status: 413 });
  const key = newKey(body.vehicleId, kind, body.type);
  const url = await presignUpload(key, body.type);
  return NextResponse.json({ key, url });
}
