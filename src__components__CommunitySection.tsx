import Image from 'next/image';
import { COMMUNITY_URL } from '@/config/whatsapp';
import { IconRefresh, IconShield, IconWhatsApp } from './Icons';
import { Reveal } from './Reveal';
import communityLogo from '../../public/brand/comunidade-everest.webp';

const IconTag = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M3 12V4h8l9 9-8 8z" />
    <circle cx="7.5" cy="8.5" r="1.5" />
  </svg>
);

const benefits = [
  { icon: IconTag, title: 'Ofertas especiais', text: 'Veículos selecionados com preços e condições diferenciadas.' },
  { icon: IconRefresh, title: 'Novidades em primeira mão', text: 'Fique por dentro dos carros que chegam ao nosso estoque.' },
  { icon: IconShield, title: 'Oportunidades exclusivas', text: 'Acompanhe campanhas e ações especiais para a comunidade.' },
];

export function CommunitySection() {
  return (
    <section className="section community" aria-labelledby="comunidade-title">
      <div className="container community-grid">
        <Reveal className="community-logo">
          <Image
            src={communityLogo}
            alt="Comunidade Everest no WhatsApp"
            sizes="(max-width: 899px) 340px, 460px"
            quality={90}
            loading="lazy"
          />
        </Reveal>
        <Reveal className="community-text" delay>
          <span className="eyebrow">Faça parte da nossa comunidade</span>
          <h2 id="comunidade-title">O seu próximo carro pode estar na Comunidade Everest!</h2>
          <div className="community-desc">
            <p>
              Criamos um espaço exclusivo no WhatsApp para quem quer ficar por dentro das melhores oportunidades da
              Everest Automóveis.
            </p>
            <p>
              Na nossa comunidade, você recebe novidades do estoque, conhece veículos selecionados com condições e preços
              especiais e acompanha comunicações exclusivas para os participantes.
            </p>
          </div>
          <ul className="community-benefits">
            {benefits.map((b) => (
              <li key={b.title}>
                <span className="diff-icon"><b.icon /></span>
                <div>
                  <strong>{b.title}</strong>
                  <span>{b.text}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="community-cta">
            <a href={COMMUNITY_URL} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg">
              <IconWhatsApp /> QUERO ENTRAR NA COMUNIDADE
            </a>
            <small>Entre gratuitamente e fique por dentro das oportunidades da Everest.</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
