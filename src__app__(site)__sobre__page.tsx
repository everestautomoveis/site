import Image from 'next/image';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { IconArrow } from '@/components/Icons';
import { fullAddress, site } from '@/config/site';
import { pageMetadata } from '@/lib/seo';
import fachada from '../../../../public/loja/everest-fachada.webp';
import patio from '../../../../public/loja/everest-patio.webp';

export const metadata = pageMetadata({
  title: 'Sobre a Everest Automóveis',
  description: 'Conheça a Everest Automóveis, revenda de veículos seminovos no Boqueirão, em Curitiba.',
  path: '/sobre',
});

/**
 * Textos institucionais. Fatos como tempo de mercado entram em
 * NEXT_PUBLIC_ABOUT_HIGHLIGHT somente depois de confirmados pela loja.
 */
export default function AboutPage() {
  const highlight = process.env.NEXT_PUBLIC_ABOUT_HIGHLIGHT?.trim();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Sobre nós', href: '/sobre' }]} />
          <h1>Sobre a Everest Automóveis</h1>
          <p>Revenda de veículos seminovos no {site.address.neighborhood}, em {site.address.city}.</p>
        </div>
      </section>
      <section className="section">
        <div className="container split-intro" style={{ alignItems: 'center' }}>
          <div className="prose">
            {highlight ? <p><strong>{highlight}</strong></p> : null}
            <p>
              A Everest Automóveis trabalha com carros e motos seminovos para quem procura um veículo para o dia a dia, para a
              família ou para o trabalho. Nosso estoque fica disponível no site, com fotos, preços e as informações de cada
              veículo.
            </p>
            <p>
              O atendimento é direto com a equipe da loja. Você pode tirar dúvidas pelo WhatsApp, pedir mais fotos ou
              combinar uma visita para conhecer o carro pessoalmente.
            </p>
            <p>Endereço: {fullAddress()}.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
              <Link href="/estoque" className="btn btn-primary">Ver estoque <IconArrow /></Link>
              <Link href="/contato" className="btn btn-outline">Contato</Link>
            </div>
          </div>
          <figure className="about-photo">
            <Image
              src={fachada}
              alt="Fachada da Everest Automóveis com o letreiro da loja, no Boqueirão, em Curitiba"
              sizes="(max-width: 1024px) 92vw, 560px"
              placeholder="blur"
              priority
            />
          </figure>
        </div>
        <div className="container">
          <figure className="about-photo about-photo--wide">
            <Image
              src={patio}
              alt="Pátio da Everest Automóveis com veículos expostos em frente à loja"
              sizes="(max-width: 1280px) 94vw, 1180px"
              placeholder="blur"
            />
          </figure>
        </div>
      </section>
    </>
  );
}
