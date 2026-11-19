'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { nav } from '@/config/site';
import { IconArrow, IconClose, IconMenu, IconWhatsApp } from './Icons';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';

interface Props {
  ctaHref: string;
  ctaExternal: boolean;
  /** Páginas com fundo escuro no topo começam com header transparente */
  contactLine?: string;
}

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ ctaHref, ctaExternal, contactLine }: Props) {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  const cta = (className: string) => (
    <a
      href={ctaHref}
      className={className}
      {...(ctaExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {ctaExternal ? <IconWhatsApp /> : null}
      Falar com um consultor
    </a>
  );

  return (
    <header className="site-header" data-solid={solid || pathname !== '/' ? 'true' : 'false'}>
      <div className="container">
        <Link href="/" className="brand-link" aria-label="Everest Automóveis, página inicial">
          <Logo priority />
        </Link>
        <nav className="main-nav" aria-label="Principal">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-cta">
          <SocialLinks className="social-links social-links--header" />
          {cta('btn btn-primary')}
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Abrir menu"
          onClick={() => setOpen(true)}
        >
          <IconMenu />
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-menu-top">
            <Link href="/" className="brand-link" aria-label="Página inicial">
              <Logo />
            </Link>
            <button ref={closeRef} type="button" className="menu-toggle" aria-label="Fechar menu" onClick={() => setOpen(false)}>
              <IconClose />
            </button>
          </div>
          <nav aria-label="Menu principal">
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
                    {item.label}
                    <IconArrow width={20} height={20} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <SocialLinks className="social-links social-links--menu" />
          {cta('btn btn-primary btn-lg btn-block')}
          {contactLine ? <p className="mobile-menu-meta">{contactLine}</p> : null}
        </div>
      )}
    </header>
  );
}
