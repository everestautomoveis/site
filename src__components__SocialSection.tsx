import Image from 'next/image';
import { RemoteImage } from './RemoteImage';
import Link from 'next/link';
import { socials } from '@/config/site';
import { IconInstagram } from './Icons';
import { SocialLinks } from './SocialLinks';
import logo from '../../public/brand/everest-logo.webp';
import fachada from '../../public/loja/everest-fachada.webp';
import patio from '../../public/loja/everest-patio.webp';

interface Tile {
  href: string;
  src: string | typeof fachada;
  alt: string;
}

/**
 * Seção do Instagram. Sem integração com a API do Instagram, a prévia usa só
 * imagens reais da Everest: fotos da loja e dos veículos do estoque atual.
 * Nenhuma publicação é simulada.
 */
export function SocialSection({ vehicles }: { vehicles: Array<{ slug: string; image: string; alt: string }> }) {
  const ig = socials.find((s) => s.id === 'instagram')!;
  const tiles: Tile[] = [
    { href: '/sobre', src: fachada, alt: 'Fachada da Everest Automóveis' },
    ...vehicles.slice(0, 4).map((v) => ({ href: `/estoque/${v.slug}`, src: v.image, alt: v.alt })),
    { href: '/sobre', src: patio, alt: 'Pátio da Everest Automóveis' },
  ];

  return (
    <section className="section social-section" aria-labelledby="redes-title">
      <div className="container social-grid">
        <div className="social-text">
          <span className="eyebrow">Redes sociais</span>
          <h2 id="redes-title">Acompanhe a Everest nas redes sociais</h2>
          <p className="lead">
            Novidades do nosso estoque, vídeos dos veículos, dicas automotivas e muito mais. Acompanhe nossos conteúdos e
            fique por dentro de tudo o que acontece na Everest Automóveis.
          </p>
          <div className="social-actions">
            <a href={ig.href} target="_blank" rel="noopener noreferrer" className="btn btn-instagram btn-lg">
              <IconInstagram /> Seguir no Instagram
            </a>
            <SocialLinks />
          </div>
        </div>

        <div className="ig-preview">
          <div className="ig-head">
            <span className="ig-avatar">
              <span>
                <Image src={logo} alt="" sizes="48px" />
              </span>
            </span>
            <div>
              <strong>{ig.handle}</strong>
              <small>Everest Automóveis</small>
            </div>
            <a href={ig.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary" aria-label="Seguir a Everest no Instagram (abre em nova aba)">
              Seguir
            </a>
          </div>
          <div className="ig-tiles">
            {tiles.map((t, i) => (
              <Link key={i} href={t.href} aria-label={t.alt}>
                {typeof t.src === 'string' ? (
                  <RemoteImage src={t.src} alt={t.alt} fill sizes="(max-width: 900px) 30vw, 170px" loading="lazy" />
                ) : (
                  <Image src={t.src} alt={t.alt} fill sizes="(max-width: 900px) 30vw, 170px" loading="lazy" />
                )}
              </Link>
            ))}
          </div>
          <p className="ig-note">Fotos da nossa loja e de veículos do estoque atual.</p>
        </div>
      </div>
    </section>
  );
}
