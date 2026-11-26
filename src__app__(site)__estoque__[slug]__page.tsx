import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getStock } from '@/lib/revendamais/stock';
import { idFromSlug, toCard } from '@/lib/revendamais/normalize';
import { relatedVehicles } from '@/lib/revendamais/query';
import { getPublicVideo } from '@/lib/videos';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Gallery } from '@/components/Gallery';
import { VehicleCard } from '@/components/VehicleCard';
import { VerticalVideo } from '@/components/VerticalVideo';
import { JsonLd } from '@/components/JsonLd';
import { IconArrow, IconCheck, IconWhatsApp } from '@/components/Icons';
import { formatKm, formatPrice } from '@/lib/format';
import { pageMetadata, vehicleJsonLd } from '@/lib/seo';
import { formatPhone, site, whatsappLink } from '@/config/site';
import { vehicleMessage } from '@/config/whatsapp';
import type { Vehicle } from '@/lib/revendamais/types';

export const revalidate = 600;
export const dynamicParams = true;

/** Páginas geradas sob demanda e mantidas em cache (ISR). */
export function generateStaticParams() {
  return [];
}

type Params = Promise<{ slug: string }>;

async function load(slug: string) {
  const id = idFromSlug(slug);
  if (!id) return { stock: null, vehicle: null };
  const stock = await getStock();
  // Se o estoque está totalmente indisponível, não marcamos a página como inexistente
  if (stock.status === 'unavailable') throw new Error('Estoque temporariamente indisponível');
  return { stock, vehicle: stock.vehicles.find((v) => v.id === id) ?? null };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const { vehicle: v } = await load(slug);
  if (!v) return { title: 'Veículo não está mais disponível', robots: { index: false, follow: true } };
  const title = `${v.fullName} ${v.yearLabel}`.trim();
  const details = [v.yearLabel, v.mileage !== null ? formatKm(v.mileage) : null, v.transmission, v.fuel, v.color].filter(Boolean).join(', ');
  return pageMetadata({
    title: `${title} | ${formatPrice(v.price)}`,
    description: `${title} à venda na Everest Automóveis, em Curitiba. ${details}. Veja fotos, ficha técnica e fale com a equipe pelo WhatsApp.`,
    path: `/estoque/${v.slug}`,
    image: v.images[0] ?? null,
  });
}

function specs(v: Vehicle) {
  return [
    ['Marca', v.make],
    ['Modelo', v.model],
    ['Versão', v.version],
    ['Ano', v.yearLabel],
    ['Quilometragem', v.mileage !== null ? formatKm(v.mileage) : ''],
    ['Câmbio', v.transmission],
    ['Combustível', v.fuel],
    ['Motor', v.engine],
    ['Cor', v.color],
    ['Portas', v.doors ? String(v.doors) : ''],
    ['Carroceria', v.bodyType],
    ['Laudo cautelar', v.inspection],
  ].filter(([, value]) => value) as Array<[string, string]>;
}

export default async function VehiclePage({ params }: { params: Params }) {
  const { slug } = await params;
  const { stock, vehicle: v } = await load(slug);
  if (!v || !stock) notFound();
  if (slug !== v.slug) permanentRedirect(`/estoque/${v.slug}`);

  const video = await getPublicVideo(v.id);
  const related = relatedVehicles(stock.vehicles, v, 4);
  const url = `${site.url}/estoque/${v.slug}`;
  const wa = whatsappLink(vehicleMessage({ make: v.make, model: v.model, version: v.version, year: v.year }));
  const contactHref = wa ?? '/contato';
  const ext = wa ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const title = `${v.fullName} ${v.yearLabel}`.trim();

  return (
    <div className="vdp has-sticky-cta">
      <div className="container">
        <Breadcrumbs
          light
          items={[
            { name: 'Estoque', href: '/estoque' },
            { name: v.make, href: `/estoque?marca=${v.makeSlug}` },
            { name: `${v.model} ${v.yearLabel}`.trim(), href: `/estoque/${v.slug}` },
          ]}
        />
        <div className="vdp-grid">
          <div className="vdp-gallery">
            <Gallery images={v.images} thumbs={v.thumbs} alt={title} />
          </div>
          <div className="vdp-content">

            <section className="vdp-block" aria-labelledby="ficha">
              <h2 id="ficha">Ficha técnica</h2>
              <dl className="spec-table">
                {specs(v).map(([k, val]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{val}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {video ? (
              <section className="vdp-block" aria-labelledby="video-title">
                <div className="reel-section">
                  <VerticalVideo source={video.source} src={video.videoUrl} poster={video.posterUrl ?? v.images[0] ?? null} title={v.name} />
                  <div className="reel-text">
                    <h2 id="video-title">Conheça este carro de perto</h2>
                    <p>Veja os detalhes do {v.name} em vídeo. Se quiser mais imagens ou agendar uma visita, fale com a equipe.</p>
                    <a href={contactHref} className="btn btn-whatsapp" {...ext}>
                      <IconWhatsApp /> Falar sobre este veículo
                    </a>
                  </div>
                </div>
              </section>
            ) : null}

            {v.options.length ? (
              <section className="vdp-block" aria-labelledby="opcionais">
                <h2 id="opcionais">Características e opcionais</h2>
                <ul className="option-list">
                  {v.options.map((o) => (
                    <li key={o}>
                      <IconCheck /> {o}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {v.notes.length ? (
              <section className="vdp-block notes" aria-labelledby="descricao">
                <h2 id="descricao">Descrição</h2>
                {v.notes.map((n, i) => (
                  <p key={i}>{n}</p>
                ))}
              </section>
            ) : null}
          </div>

          <aside className="vdp-summary vdp-aside" aria-label="Resumo e contato">
            <span className="vehicle-card-make">{v.make}</span>
            <h1>
              <span className="sr-only">{v.make} </span>
              {v.model}
              {v.yearLabel ? <span className="sr-only"> {v.yearLabel}</span> : null}
            </h1>
            {v.version ? <p className="vdp-version">{v.version}</p> : null}
            <dl className="vdp-quick">
              <div><dt>Ano</dt><dd>{v.yearLabel || 'Consulte'}</dd></div>
              <div><dt>Km</dt><dd>{formatKm(v.mileage)}</dd></div>
              <div><dt>Câmbio</dt><dd>{v.transmission || 'Consulte'}</dd></div>
              <div><dt>Combustível</dt><dd>{v.fuel || 'Consulte'}</dd></div>
            </dl>
            <div className="vdp-price">
              {v.previousPrice ? <span className="price-old">{formatPrice(v.previousPrice)}</span> : null}
              <span className="price">{formatPrice(v.price)}</span>
            </div>
            <div className="vdp-actions">
              <a href={contactHref} className="btn btn-whatsapp btn-lg btn-block" {...ext}>
                <IconWhatsApp /> Chamar no WhatsApp
              </a>
              {site.phone ? (
                <a href={`tel:+55${site.phone}`} className="btn btn-outline btn-block">
                  Ligar: {formatPhone(site.phone)}
                </a>
              ) : null}
            </div>
            <p className="disclaimer">
              Preço e disponibilidade sujeitos a alteração. Confirme as condições com a equipe antes de visitar a loja.
            </p>
          </aside>
        </div>

        {related.length ? (
          <section style={{ marginTop: 48 }} aria-labelledby="outros">
            <div className="section-head">
              <h2 id="outros">Outros veículos disponíveis</h2>
              <Link href="/estoque" className="btn btn-outline">
                Ver estoque completo <IconArrow />
              </Link>
            </div>
            <div className="vehicle-grid">
              {related.map((r) => (
                <VehicleCard key={r.id} v={toCard(r, stock.newIds.has(r.id))} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="sticky-cta">
        <div>
          <span className="price">{formatPrice(v.price)}</span>
        </div>
        <a href={contactHref} className="btn btn-whatsapp" {...ext}>
          <IconWhatsApp /> WhatsApp
        </a>
      </div>

      <JsonLd data={vehicleJsonLd(v, url)} />
    </div>
  );
}
