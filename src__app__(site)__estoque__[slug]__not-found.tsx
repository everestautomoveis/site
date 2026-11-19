import Link from 'next/link';
import { whatsappLink } from '@/config/site';

/**
 * Veículo vendido ou retirado do feed: responde 404 (sai do índice de busca e do
 * sitemap) com uma página útil, sem link quebrado para o visitante.
 */
export default function VehicleNotFound() {
  const wa = whatsappLink();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Estoque</span>
          <h1>Este veículo não está mais disponível</h1>
          <p>Ele pode ter sido vendido ou retirado do estoque. Veja as opções disponíveis agora ou peça uma indicação à equipe.</p>
        </div>
      </section>
      <section className="section section-light">
        <div className="container" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/estoque" className="btn btn-primary btn-lg">Ver veículos disponíveis</Link>
          {wa ? <a href={wa} className="btn btn-whatsapp btn-lg" target="_blank" rel="noopener noreferrer">Pedir indicação no WhatsApp</a> : null}
        </div>
      </section>
    </>
  );
}
