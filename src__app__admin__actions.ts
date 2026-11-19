'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSession, SESSION_COOKIE, sessionMaxAge, adminConfigured } from '@/lib/auth';
import { clearFailures, loginBlocked, registerFailure, requireAdmin, verifyPassword, verifyUser } from '@/lib/auth-server';
import { getStock } from '@/lib/revendamais/stock';
import { classifyVideoUrl, deleteVideo, getVideo, removePoster, saveVideo } from '@/lib/videos';
import { isValidKey, publicUrl, s3ObjectSize, storageDriver, MAX_VIDEO_MB, deleteObject } from '@/lib/storage';

export interface ActionState {
  ok?: boolean;
  error?: string;
  message?: string;
  user?: string;
}

async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'local';
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  if (!adminConfigured()) return { error: 'Painel não configurado. Defina ADMIN_PASSWORD_HASH e ADMIN_SESSION_SECRET.' };
  const ip = await clientIp();
  const user = String(form.get('user') ?? '');
  if (loginBlocked(ip)) return { error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.', user };
  const password = String(form.get('password') ?? '');
  const ok = verifyUser(user) && (await verifyPassword(password));
  if (!ok) {
    registerFailure(ip);
    await new Promise((r) => setTimeout(r, 600));
    return { error: 'Usuário ou senha incorretos.', user };
  }
  clearFailures(ip);
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSession(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: sessionMaxAge,
  });
  redirect('/admin');
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/admin/login');
}

/** O vídeo só pode ser associado a um veículo presente no estoque sincronizado. */
async function requireVehicle(vehicleId: string) {
  const stock = await getStock();
  const v = stock.vehicles.find((x) => x.id === vehicleId);
  if (!v) throw new Error('Este veículo não está no estoque sincronizado.');
  return v;
}

function refresh(slug?: string) {
  revalidatePath('/admin', 'layout');
  if (slug) revalidatePath(`/estoque/${slug}`);
}

export async function saveVideoUrlAction(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const vehicleId = String(form.get('vehicleId') ?? '');
    const v = await requireVehicle(vehicleId);
    const parsed = classifyVideoUrl(String(form.get('url') ?? ''));
    if ('error' in parsed) return { error: parsed.error };
    await saveVideo({ vehicleId, vehicleTitle: `${v.fullName} ${v.yearLabel}`.trim(), source: parsed.source, videoUrl: parsed.url, storageKey: null, keepPoster: true });
    refresh(v.slug);
    return { ok: true, message: 'Vídeo salvo. Ele já aparece na página do veículo.' };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Não foi possível salvar.' };
  }
}

function keyBelongsTo(key: string, vehicleId: string, kind: 'video' | 'poster') {
  return isValidKey(key) && key.startsWith(`veiculos/${vehicleId}/${kind}-`);
}

export async function saveUploadedVideoAction(vehicleId: string, key: string): Promise<ActionState> {
  await requireAdmin();
  try {
    const v = await requireVehicle(vehicleId);
    if (!keyBelongsTo(key, vehicleId, 'video')) return { error: 'Arquivo inválido.' };
    if (storageDriver() === 's3') {
      const head = await s3ObjectSize(key);
      if (head.size <= 0 || head.size > MAX_VIDEO_MB * 1024 * 1024 || head.type !== 'video/mp4') {
        await deleteObject(key);
        return { error: 'O arquivo enviado não é um MP4 válido ou excede o limite.' };
      }
    }
    await saveVideo({
      vehicleId,
      vehicleTitle: `${v.fullName} ${v.yearLabel}`.trim(),
      source: 'upload',
      videoUrl: publicUrl(key),
      storageKey: key,
      keepPoster: true,
    });
    refresh(v.slug);
    return { ok: true, message: 'Vídeo enviado e publicado na página do veículo.' };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Não foi possível salvar.' };
  }
}

export async function savePosterAction(vehicleId: string, key: string): Promise<ActionState> {
  await requireAdmin();
  try {
    const v = await requireVehicle(vehicleId);
    const current = await getVideo(vehicleId);
    if (!current) return { error: 'Cadastre o vídeo antes da capa.' };
    if (!keyBelongsTo(key, vehicleId, 'poster')) return { error: 'Arquivo inválido.' };
    await saveVideo({
      vehicleId,
      vehicleTitle: current.vehicleTitle ?? v.fullName,
      source: current.source,
      videoUrl: current.videoUrl,
      storageKey: current.storageKey,
      posterUrl: publicUrl(key),
      posterKey: key,
    });
    refresh(v.slug);
    return { ok: true, message: 'Capa atualizada.' };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Não foi possível salvar a capa.' };
  }
}

export async function removePosterAction(vehicleId: string): Promise<ActionState> {
  await requireAdmin();
  await removePoster(vehicleId);
  const stock = await getStock();
  refresh(stock.vehicles.find((v) => v.id === vehicleId)?.slug);
  return { ok: true, message: 'Capa removida. A primeira foto do veículo será usada.' };
}

export async function deleteVideoAction(vehicleId: string): Promise<ActionState> {
  await requireAdmin();
  await deleteVideo(vehicleId);
  const stock = await getStock();
  refresh(stock.vehicles.find((v) => v.id === vehicleId)?.slug);
  return { ok: true, message: 'Vídeo excluído.' };
}

export async function syncNowAction(): Promise<ActionState> {
  await requireAdmin();
  const s = await getStock({ force: true });
  if (s.status === 'fresh') {
    revalidatePath('/', 'layout');
    return { ok: true, message: `Estoque sincronizado: ${s.vehicles.length} veículos.` };
  }
  return { error: 'Não foi possível consultar o Revenda Mais agora. O site segue com a última versão válida do estoque.' };
}
