import { Breadcrumbs } from '@/components/Breadcrumbs';
import { MapEmbed } from '@/components/MapEmbed';
import { IconClock, IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp } from '@/components/Icons';
import { formatPhone, fullAddress, site, whatsappLink, hoursLines, mapsDirectionsUrl, mapsEmbedUrl } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contato e localização',
  description: `Fale com a Everest Automóveis pelo WhatsApp ou visite a loja: ${fullAddress()}.`,
  path: '/contato',
});

export default function ContactPage() {
  const wa = whatsappLink();
  const a = site.address;
  const mapQuery = encodeURIComponent(`${site.name}, ${a.street}, ${a.number}, ${a.neighborhood}, ${a.city} - ${a.state}`);
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Contato', href: '/contato' }]} />
          <h1>Fale com a Everest</h1>
          <p>Tire dúvidas sobre um veículo, peça mais fotos ou combine uma visita à loja.</p>
        </div>
      </section>
      <section className="section section-light">
        <div className="container contact-grid">
          <div className="contact-card">
            <h2>Atendimento</h2>
            <ul className="contact-list">
              {wa ? (
                <li>
                  <IconWhatsApp />
                  <div>
                    <strong>WhatsApp</strong>
                    <a href={wa} target="_blank" rel="noopener noreferrer">Iniciar conversa</a>
                  </div>
                </li>
              ) : null}
              {site.phone ? (
                <li>
                  <IconPhone />
                  <div>
                    <strong>Telefone</strong>
                    <a href={`tel:+55${site.phone}`}>{formatPhone(site.phone)}</a>
                  </div>
                </li>
              ) : null}
              {site.email ? (
                <li>
                  <IconMail />
                  <div>
                    <strong>E-mail</strong>
                    <a href={`mailto:${site.email}`}>{site.email}</a>
                  </div>
                </li>
              ) : null}
              <li>
                <IconPin />
                <div>
                  <strong>Endereço</strong>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer">
                    {fullAddress()}
                  </a>
                </div>
              </li>
              {hoursLines().length ? (
                <li>
                  <IconClock />
                  <div>
                    <strong>Horário de funcionamento</strong>
                    {hoursLines().map((h) => <div key={h}>{h}</div>)}
                  </div>
                </li>
              ) : null}
              {site.instagram ? (
                <li>
                  <IconInstagram />
                  <div>
                    <strong>Instagram</strong>
                    <a href={site.instagram} target="_blank" rel="noopener noreferrer">Seguir a Everest</a>
                  </div>
                </li>
              ) : null}
            </ul>
            {wa ? (
              <a href={wa} className="btn btn-whatsapp btn-lg btn-block" style={{ marginTop: 28 }} target="_blank" rel="noopener noreferrer">
                <IconWhatsApp /> Falar com um consultor
              </a>
            ) : null}
          </div>
          <MapEmbed
            className="map-frame"
            src={mapsEmbedUrl()}
            title={`Mapa: ${fullAddress()}`}
            directionsUrl={mapsDirectionsUrl()}
          />
        </div>
      </section>
    </>
  );
}
