import Image from 'next/image';
import Link from 'next/link';
import { getStock } from '@/lib/revendamais/stock';
import { heroSearchData, sortVehicles } from '@/lib/revendamais/query';
import { toCard } from '@/lib/revendamais/normalize';
import { HeroSearch } from '@/components/HeroSearch';
import { HeroFeature } from '@/components/HeroFeature';
import { VehicleCard } from '@/components/VehicleCard';
import { BlogCard } from '@/components/BlogCard';
import { CommunitySection } from '@/components/CommunitySection';
import { LocationSection } from '@/components/LocationSection';
import { SocialSection } from '@/components/SocialSection';
import { StockUnavailable } from '@/components/StockNotice';
import { IconArrow, IconChat, IconShield, IconUser } from '@/components/Icons';
import { articles } from '@/content/blog';
import { site } from '@/config/site';
import { pageMetadata } from '@/lib/seo';
import mark from '../../../public/brand/everest-mountain-mark.webp';

export const revalidate = 600;

export const metadata = pageMetadata({
  title: 'Everest Automóveis | Carros seminovos no Boqueirão, Curitiba',
  description:
    'Encontre seu próximo carro na Everest Automóveis. Estoque de seminovos com fotos, preços e atendimento direto pelo WhatsApp, no Boqueirão, em Curitiba.',
  path: '/',
});

const HOME_LIMIT = 8;

export default async function HomePage() {
  const stock = await getStock();
  const sorted = sortVehicles(stock.vehicles, 'relevancia');
  const withPhotos = sorted.filter((v) => v.images.length > 0);
  const selection = (withPhotos.length >= HOME_LIMIT ? withPhotos : sorted).slice(0, HOME_LIMIT);
  // Destaques da hero: marcados como destaque no Revenda Mais primeiro, depois os demais com foto
  const features = [...withPhotos.filter((v) => v.featured), ...withPhotos.filter((v) => !v.featured)]
    .slice(0, 6)
    .map((v) => ({
      slug: v.slug,
      image: v.images[0],
      alt: `${v.fullName} ${v.yearLabel}`.trim(),
      label: v.featured ? 'Destaque do estoque' : 'Disponível agora',
      name: v.name,
      sub: [v.version, v.yearLabel].filter(Boolean).join(' · '),
      price: v.price,
    }));
  const search = heroSearchData(stock.vehicles);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className={`hero-bg${site.heroImage ? '' : ' hero-bg--plain'}`}>
          {site.heroImage ? (
            <Image src={site.heroImage} alt="" fill priority sizes="100vw" quality={80} />
          ) : (
            <Image src={mark} alt="" className="hero-mark" priority sizes="820px" />
          )}
        </div>
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Seminovos em Curitiba</span>
            <h1 id="hero-title">Seu próximo carro está na Everest.</h1>
            <p className="hero-lead">
              Encontre o veículo ideal para o seu momento. Explore nosso estoque e fale diretamente com nossa equipe.
            </p>
            {stock.vehicles.length ? <HeroSearch data={search} /> : null}
          </div>
          {features.length > 0 && !site.heroImage ? <HeroFeature items={features} /> : null}
        </div>
      </section>

      <section className="section section-light" aria-labelledby="estoque-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="estoque-title">Encontre o carro que combina com você.</h2>
              {stock.vehicles.length ? (
                <p>
                  {stock.vehicles.length} veículos disponíveis no momento. Fotos, preços e informações de cada um.
                </p>
              ) : null}
            </div>
            {stock.vehicles.length ? (
              <Link href="/estoque" className="btn btn-outline">
                Ver estoque completo <IconArrow />
              </Link>
            ) : null}
          </div>
          {selection.length ? (
            <div className="vehicle-grid">
              {selection.map((v, i) => (
                <VehicleCard key={v.id} v={toCard(v, stock.newIds.has(v.id))} priority={i < 2} />
              ))}
            </div>
          ) : (
            <StockUnavailable />
          )}
          {stock.vehicles.length ? (
            <div className="center-cta">
              <Link href="/estoque" className="btn btn-dark btn-lg">
                Ver estoque completo <IconArrow />
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <CommunitySection />

      <section className="section section-dark" aria-labelledby="diferenciais-title">
        <div className="container">
          <div className="split-intro">
            <h2 id="diferenciais-title">Seu próximo negócio começa com uma boa escolha.</h2>
            <p>
              Na Everest Automóveis, você encontra opções para diferentes estilos de vida e pode conversar diretamente com
              nossa equipe para conhecer os veículos disponíveis.
            </p>
          </div>
          <div className="diff-grid">
            <div className="diff-item">
              <span className="diff-icon"><IconUser /></span>
              <h3>Atendimento personalizado</h3>
              <p>Converse com a equipe sobre o carro que você procura e tire suas dúvidas.</p>
            </div>
            <div className="diff-item">
              <span className="diff-icon"><IconShield /></span>
              <h3>Qualidade e procedência</h3>
              <p>Veículos selecionados com atenção à qualidade e à procedência, para você fazer seu próximo negócio com mais confiança.</p>
            </div>
            <div className="diff-item">
              <span className="diff-icon"><IconChat /></span>
              <h3>Contato direto com a equipe</h3>
              <p>Fale pelo WhatsApp ou visite a loja no Boqueirão.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="blog-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="blog-title">Everest Blog</h2>
              <p>Dicas e informações para ajudar você a fazer uma boa escolha.</p>
            </div>
            <Link href="/blog" className="btn btn-outline">
              Todos os artigos <IconArrow />
            </Link>
          </div>
          <div className="blog-grid">
            {articles.slice(0, 3).map((a) => (
              <BlogCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>

      <LocationSection />

      <SocialSection
        vehicles={withPhotos.slice(0, 4).map((v) => ({ slug: v.slug, image: v.thumbs[0] ?? v.images[0], alt: `${v.fullName} ${v.yearLabel}`.trim() }))}
      />
    </>
  );
}
