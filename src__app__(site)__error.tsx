'use client';

import Link from 'next/link';

/** Erro inesperado: mensagem amigável, sem detalhes técnicos. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Instabilidade momentânea</span>
          <h1>Não foi possível carregar esta página agora</h1>
          <p>Estamos atualizando as informações. Tente novamente em alguns instantes.</p>
        </div>
      </section>
      <section className="section">
        <div className="container" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>Tentar novamente</button>
          <Link href="/" className="btn btn-outline">Ir para o início</Link>
        </div>
      </section>
    </>
  );
}
