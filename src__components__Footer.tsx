import Link from 'next/link';
import { formatCnpj, formatPhone, fullAddress, nav, site, whatsappLink, hoursLines } from '@/config/site';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';
import { CookiePreferencesButton } from './CookieConsent';

export function Footer() {
  const wa = whatsappLink();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>Revenda de veículos seminovos no {site.address.neighborhood}, em {site.address.city}.</p>
            <SocialLinks className="social-links social-links--footer" />
          </div>
          <div>
            <h2>Navegação</h2>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Estoque e conteúdo</h2>
            <ul>
              <li><Link href="/estoque">Todos os veículos</Link></li>
              <li><Link href="/estoque?tipo=carro">Carros</Link></li>
              <li><Link href="/estoque?tipo=moto">Motos</Link></li>
              <li><Link href="/blog">Everest Blog</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contato</h2>
            <ul>
              <li>{fullAddress()}</li>
              {site.phone ? <li><a href={`tel:+55${site.phone}`}>{formatPhone(site.phone)}</a></li> : null}
              {wa ? <li><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp: falar com um consultor</a></li> : null}
              {hoursLines().map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {site.legalName} · CNPJ {formatCnpj(site.cnpj)}</span>
          <nav aria-label="Informações legais" className="footer-legal">
            <Link href="/politica-de-privacidade">Política de Privacidade</Link>
            <Link href="/politica-de-cookies">Política de Cookies</Link>
            <CookiePreferencesButton />
          </nav>
        </div>
      </div>
    </footer>
  );
}
