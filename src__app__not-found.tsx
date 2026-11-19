import Link from 'next/link';
import SiteLayout from './(site)/layout';

export default function NotFound() {
  return (
    <SiteLayout>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Página não encontrada</span>
          <h1>Não encontramos esta página</h1>
          <p>O endereço pode ter mudado. Use os links abaixo para continuar.</p>
        </div>
      </section>
      <section className="section">
        <div className="container" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/estoque" className="btn btn-primary">Ver estoque</Link>
          <Link href="/" className="btn btn-outline">Ir para o início</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
