import { socials, type SocialId } from '@/config/site';
import { IconFacebook, IconInstagram, IconTikTok } from './Icons';

const ICONS: Record<SocialId, (p: React.SVGProps<SVGSVGElement>) => React.ReactElement> = {
  instagram: IconInstagram,
  tiktok: IconTikTok,
  facebook: IconFacebook,
};

/** Ícones das redes sociais (cabeçalho, menu mobile e rodapé). */
export function SocialLinks({ className = 'social-links' }: { className?: string }) {
  return (
    <ul className={className} aria-label="Redes sociais da Everest Automóveis">
      {socials.map((s) => {
        const Icon = ICONS[s.id];
        return (
          <li key={s.id}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} da Everest Automóveis (abre em nova aba)`} title={s.label}>
              <Icon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
