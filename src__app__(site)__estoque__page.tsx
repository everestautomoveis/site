import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { getStock } from '@/lib/revendamais/stock';
import { buildFacets, filterVehicles, filtersToSearch, parseFilters, sortVehicles, type StockFilters as F } from '@/lib/revendamais/query';
import { toCard } from '@/lib/revendamais/normalize';
import { VehicleCard } from '@/components/VehicleCard';
import { SortSelect, StockFilters } from '@/components/StockFilters';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { StockUnavailable } from '@/components/StockNotice';
import { IconClose } from '@/components/Icons';
import { formatDateTime } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { whatsappLink } from '@/config/site';

const PER_PAGE = 24;
type SP = Promise<Record<string, string | string[] | undefined>>;

/** Páginas por marca (e marca + modelo) são indexáveis; combinações livres não. */
function seoScope(f: F, sp: Record<string, unknown>) {
  const keys = Object.keys(sp).filter((k) => sp[k]);
  const onlyMake = keys.every((k) => k === 'marca' || k === 'modelo');
  return onlyMake && f.marca ? { indexable: true } : { indexable: keys.length === 0 };
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const stock = await getStock();
  const { indexable } = seoScope(f, sp);
  const make = stock.vehicles.find((v) => v.makeSlug === f.marca);
  const model = f.modelo ? stock.vehicles.find((v) => v.makeSlug === f.marca && v.modelSlug === f.modelo) : null;

  if (make && indexable) {
    const label = model ? `${make.make} ${model.model}` : make.make;
    const path = `/estoque${filtersToSearch({ marca: f.marca, modelo: model ? f.modelo : undefined })}`;
    return pageMetadata({
      title: `${label} seminovos em Curitiba`,
      description: `Veja ${label} disponíveis na Everest Automóveis, no Boqueirão, em Curitiba. Fotos, preços e contato direto com a equipe.`,
      path,
    });
  }
  const base = pageMetadata({
    title: 'Estoque de veículos seminovos em Curitiba',
    description:
      'Estoque completo da Everest Automóveis: filtre por marca, modelo, preço, ano e câmbio. Veículos seminovos no Boqueirão, em Curitiba.',
    path: '/estoque',
    noindex: !indexable,
  });
  return base;
}

function Chip({ label, href }: { label: string; href: string }) {
  return (
    <Link href={href} className="chip" scroll={false} aria-label={`Remover filtro ${label}`}>
      {label} <IconClose />
    </Link>
  );
}

export default async function StockPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const page = Math.max(1, Number(Array.isArray(sp.pagina) ? sp.pagina[0] : sp.pagina) || 1);
  const stock = await getStock();
  const all = stock.vehicles;
  const results = sortVehicles(filterVehicles(all, f), f.ordem ?? 'relevancia');
  const facets = buildFacets(all, f);
  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const current = Math.min(page, pages);
  const slice = results.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const label = (list: Array<{ value: string; label: string }>, v?: string) => list.find((o) => o.value === v)?.label ?? v;
  const chips: Array<{ label: string; key: keyof F }> = [];
  if (f.q) chips.push({ label: `"${f.q}"`, key: 'q' });
  if (f.tipo) chips.push({ label: label(facets.tipos, f.tipo)!, key: 'tipo' });
  if (f.marca) chips.push({ label: label(facets.marcas, f.marca)!, key: 'marca' });
  if (f.modelo) chips.push({ label: label(facets.modelos, f.modelo)!, key: 'modelo' });
  if (f.preco) chips.push({ label: label(facets.precos, f.preco) ?? 'Preço', key: 'preco' });
  if (f.ano_min) chips.push({ label: `A partir de ${f.ano_min}`, key: 'ano_min' });
  if (f.ano_max) chips.push({ label: `Até ${f.ano_max}`, key: 'ano_max' });
  if (f.km_max) chips.push({ label: `Até ${f.km_max.toLocaleString('pt-BR')} km`, key: 'km_max' });
  if (f.cambio) chips.push({ label: label(facets.cambios, f.cambio)!, key: 'cambio' });
  if (f.combustivel) chips.push({ label: label(facets.combustiveis, f.combustivel)!, key: 'combustivel' });
  if (f.carroceria) chips.push({ label: label(facets.carrocerias, f.carroceria)!, key: 'carroceria' });
  if (f.cor) chips.push({ label: label(facets.cores, f.cor)!, key: 'cor' });

  const makeName = f.marca ? label(facets.marcas, f.marca) : null;
  const heading = makeName && !f.modelo ? `${makeName} seminovos` : makeName && f.modelo ? `${makeName} ${label(facets.modelos, f.modelo)}` : 'Estoque';
  const wa = whatsappLink();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Estoque', href: '/estoque' }]} />
          <h1>{heading}</h1>
          <p>
            Veículos disponíveis na Everest Automóveis, com fotos e preços.
            {stock.syncedAt ? ` Estoque sincronizado com o sistema da loja em ${formatDateTime(stock.syncedAt)}.` : ''}
          </p>
        </div>
      </section>

      <section className="section section-light" style={{ paddingTop: 32 }}>
        <div className="container">
          {all.length === 0 ? (
            <StockUnavailable />
          ) : (
            <div className="stock-layout">
              <div>
                <Suspense>
                  <StockFilters facets={facets} filters={f} total={results.length} />
                </Suspense>
              </div>
              <div className="stock-results">
                <div className="stock-toolbar">
                  <p className="stock-count" aria-live="polite">
                    {results.length} {results.length === 1 ? 'veículo' : 'veículos'} <span>de {all.length}</span>
                  </p>
                  <Suspense>
                    <SortSelect value={f.ordem ?? 'relevancia'} />
                  </Suspense>
                </div>
                {chips.length ? (
                  <div className="chips">
                    {chips.map((c) => (
                      <Chip
                        key={c.key}
                        label={c.label}
                        href={`/estoque${filtersToSearch(f, c.key === 'marca' ? { marca: undefined, modelo: undefined } : { [c.key]: undefined })}`}
                      />
                    ))}
                    <Link href="/estoque" className="chip">Limpar tudo</Link>
                  </div>
                ) : null}

                {slice.length ? (
                  <div className="vehicle-grid">
                    {slice.map((v, i) => (
                      <VehicleCard key={v.id} v={toCard(v, stock.newIds.has(v.id))} priority={i < 2} headingLevel={2} />
                    ))}
                  </div>
                ) : (
                  <div className="notice" role="status">
                    <div>
                      <h3>Nenhum veículo com esses filtros</h3>
                      <p>Tente remover algum filtro ou fale com a equipe. Podemos ajudar a encontrar o que você procura.</p>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <Link href="/estoque" className="btn btn-dark">Ver todo o estoque</Link>
                        {wa ? <a href={wa} className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a> : null}
                      </div>
                    </div>
                  </div>
                )}

                {pages > 1 ? (
                  <nav className="pagination" aria-label="Páginas">
                    {Array.from({ length: pages }, (_, i) => i + 1).map((p) =>
                      p === current ? (
                        <span key={p} aria-current="page">{p}</span>
                      ) : (
                        <Link key={p} href={`/estoque${filtersToSearch(f)}${filtersToSearch(f) ? '&' : '?'}pagina=${p}`.replace('?&', '?')}>
                          {p}
                        </Link>
                      ),
                    )}
                  </nav>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
