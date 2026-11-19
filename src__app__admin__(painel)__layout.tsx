import Link from 'next/link';
import { requireAdmin } from '@/lib/auth-server';
import { logout } from '../actions';
import { Logo } from '@/components/Logo';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return (
    <>
      <header className="adm-bar">
        <Link href="/admin" className="adm-brand">
          <Logo />
          <span>Vídeos</span>
        </Link>
        <div className="adm-bar-right">
          <Link href="/" target="_blank" className="adm-link">Ver site</Link>
          <form action={logout}>
            <button type="submit" className="adm-link" title={`Conectado como ${session.u}`}>Sair</button>
          </form>
        </div>
      </header>
      <main className="adm-main">{children}</main>
    </>
  );
}
