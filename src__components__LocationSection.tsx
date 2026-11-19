import { fullAddress, mapsDirectionsUrl, mapsEmbedUrl, site } from '@/config/site';
import { IconClock, IconPin } from './Icons';
import { MapEmbed } from './MapEmbed';

/** Nossa Localização: endereço oficial cadastrado em src/config/site.ts. */
export function LocationSection() {
  const a = site.address;
  return (
    <section className="section location" aria-labelledby="localizacao-title">
      <div className="container location-grid">
        <div className="location-text">
          <span className="eyebrow">Nossa localização</span>
          <h2 id="localizacao-title">Venha conhecer a Everest Automóveis</h2>
          <p className="location-lead">
            Estamos de portas abertas para receber você! Venha conhecer nosso estoque de veículos, conferir as opções
            disponíveis e contar com um atendimento próximo e personalizado para encontrar o carro ideal.
          </p>
          <ul className="location-info">
            <li>
              <span className="diff-icon"><IconPin /></span>
              <div>
                <strong>Endereço</strong>
                <address>
                  {a.street}, {a.number}
                  <br />
                  {a.neighborhood}, {a.city}/{a.state} · CEP {a.zip.replace(/^(\d{5})(\d{3})$/, '$1-$2')}
                </address>
              </div>
            </li>
            <li>
              <span className="diff-icon"><IconClock /></span>
              <div>
                <strong>Horário de funcionamento</strong>
                <dl className="hours">
                  {site.businessHours.map((h) => (
                    <div key={h.days}>
                      <dt>{h.days}</dt>
                      <dd className={h.schema ? undefined : 'closed'}>{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          </ul>
          <a href={mapsDirectionsUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
            <IconPin /> Como chegar
          </a>
        </div>
        <MapEmbed src={mapsEmbedUrl()} title={`Mapa: ${fullAddress()}`} directionsUrl={mapsDirectionsUrl()} />
      </div>
    </section>
  );
}
