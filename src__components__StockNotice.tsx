import { whatsappLink } from '@/config/site';
import { IconAlert } from './Icons';

/** Mensagem amigável quando o estoque não pôde ser carregado. Sem detalhes técnicos. */
export function StockUnavailable() {
  const wa = whatsappLink();
  return (
    <div className="notice" role="status">
      <IconAlert />
      <div>
        <h3>Estamos atualizando o estoque</h3>
        <p>Não conseguimos carregar os veículos neste momento. Tente novamente em alguns minutos ou fale direto com a nossa equipe.</p>
        {wa ? (
          <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noopener noreferrer">
            Consultar pelo WhatsApp
          </a>
        ) : null}
      </div>
    </div>
  );
}
