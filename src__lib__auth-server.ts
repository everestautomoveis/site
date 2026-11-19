import 'server-only';
import { scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, verifySession } from './auth.ts';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;

/** Formato: scrypt:N:r:p:saltBase64:hashBase64 (sem "$", que o .env interpretaria como variável) */
export async function verifyPassword(password: string, stored = process.env.ADMIN_PASSWORD_HASH ?? '') {
  const parts = stored.trim().split(/[:$]/);
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, salt, hash] = parts;
  const expected = Buffer.from(hash, 'base64');
  const got = await scrypt(password, Buffer.from(salt, 'base64'), expected.length, {
    N: Number(N), r: Number(r), p: Number(p), maxmem: 256 * 1024 * 1024,
  });
  return got.length === expected.length && timingSafeEqual(got, expected);
}

export function verifyUser(user: string) {
  const expected = (process.env.ADMIN_USER ?? 'admin').trim().toLowerCase();
  return user.trim().toLowerCase() === expected;
}

/** Garante sessão válida em páginas, ações e rotas do painel. */
export async function requireAdmin() {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) redirect('/admin/login');
  return session;
}

export async function getAdmin() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/* Limite simples de tentativas de login por IP (memória do processo). */
const attempts = new Map<string, { n: number; until: number }>();
export function loginBlocked(ip: string) {
  const a = attempts.get(ip);
  return Boolean(a && a.n >= 5 && a.until > Date.now());
}
export function registerFailure(ip: string) {
  const a = attempts.get(ip);
  const n = a && a.until > Date.now() ? a.n + 1 : 1;
  attempts.set(ip, { n, until: Date.now() + 15 * 60_000 });
}
export function clearFailures(ip: string) {
  attempts.delete(ip);
}
