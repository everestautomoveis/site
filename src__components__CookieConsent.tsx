'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { hasAnalytics, hasMarketing, tracking } from '@/config/tracking';
import { OPEN_PREFS_EVENT, CONSENT_EVENT, readConsent, saveConsent, type Consent } from '@/lib/consent';

type W = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
  _fbq?: unknown;
};

function inject(id: string, src: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement('script');
  s.id = id;
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Google Consent Mode v2: tudo negado por padrão, atualizado conforme a escolha. */
function ensureGtag() {
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    // eslint-disable-next-line prefer-rest-params
    w.gtag = function gtag() { (w.dataLayer as unknown[]).push(arguments); };
    w.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      functionality_storage: 'denied',
      personalization_storage: 'denied',
      security_storage: 'granted',
      wait_for_update: 500,
    });
  }
  return w.gtag;
}

/**
 * Carrega as ferramentas configuradas SOMENTE com o consentimento
 * correspondente. Sem IDs configurados (situação atual), não carrega nada.
 */
function applyTags(c: Consent) {
  const w = window as W;
  const anyGoogle = tracking.gtmId || tracking.gaId || tracking.adsId;
  if (anyGoogle && (c.analytics || c.marketing || w.gtag)) {
    const gtag = ensureGtag();
    gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied',
      functionality_storage: c.functional ? 'granted' : 'denied',
      personalization_storage: c.functional ? 'granted' : 'denied',
    });
    if (tracking.gtmId && (c.analytics || c.marketing)) {
      w.dataLayer!.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      inject('gtm-script', `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tracking.gtmId)}`);
    } else if (!tracking.gtmId) {
      const gaOk = tracking.gaId && c.analytics;
      const adsOk = tracking.adsId && c.marketing;
      if (gaOk || adsOk) {
        inject('gtag-script', `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent((gaOk ? tracking.gaId : tracking.adsId)!)}`);
        gtag('js', new Date());
        if (gaOk) gtag('config', tracking.gaId);
        if (adsOk) gtag('config', tracking.adsId);
      }
    }
  }
  if (tracking.metaPixelId && c.marketing && !w.fbq) {
    const n = function (...args: unknown[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const f = n as any;
      if (f.callMethod) f.callMethod(...args);
      else f.queue.push(args);
    } as W['fbq'] & { queue: unknown[] };
    n!.push = n;
    n!.loaded = true;
    n!.version = '2.0';
    n!.queue = [];
    w.fbq = n;
    w._fbq = n;
    inject('meta-pixel', 'https://connect.facebook.net/en_US/fbevents.js');
    w.fbq!('init', tracking.metaPixelId);
    w.fbq!('track', 'PageView');
  }
}

/** Remove cookies de análise/marketing de primeira parte quando o consentimento é revogado. */
function clearTrackingCookies() {
  const names = document.cookie.split(';').map((c) => c.split('=')[0].trim());
  const host = location.hostname;
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
  for (const name of names) {
    if (!/^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(name)) continue;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/;${d ? ` domain=${d};` : ''}`;
  }
}

export function CookieConsent() {
  const [ready, setReady] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState({ functional: false, analytics: false, marketing: false });

  useEffect(() => {
    const c = readConsent();
    if (c) {
      applyTags(c);
      setDraft({ functional: c.functional, analytics: c.analytics, marketing: c.marketing });
    } else {
      setShowBanner(true);
    }
    setReady(true);
    const open = () => {
      const cur = readConsent();
      setDraft({ functional: !!cur?.functional, analytics: !!cur?.analytics, marketing: !!cur?.marketing });
      setCustom(true);
      setShowBanner(true);
    };
    window.addEventListener(OPEN_PREFS_EVENT, open);
    return () => window.removeEventListener(OPEN_PREFS_EVENT, open);
  }, []);

  // Mantém o rascunho em sincronia se outra parte do site alterar o consentimento (ex.: "carregar mapa")
  useEffect(() => {
    const on = (e: Event) => {
      const c = (e as CustomEvent<Consent>).detail;
      setDraft({ functional: c.functional, analytics: c.analytics, marketing: c.marketing });
    };
    window.addEventListener(CONSENT_EVENT, on);
    return () => window.removeEventListener(CONSENT_EVENT, on);
  }, []);

  const commit = useCallback((next: { functional: boolean; analytics: boolean; marketing: boolean }) => {
    const prev = readConsent();
    const revoked = (prev?.analytics && !next.analytics) || (prev?.marketing && !next.marketing);
    const c = saveConsent({
      functional: next.functional,
      analytics: hasAnalytics ? next.analytics : false,
      marketing: hasMarketing ? next.marketing : false,
    });
    setShowBanner(false);
    setCustom(false);
    if (revoked) {
      clearTrackingCookies();
      // Recarrega para descarregar scripts já executados
      window.location.reload();
      return;
    }
    applyTags(c);
  }, []);

  if (!ready || !showBanner) return null;

  return (
    <section className="cookie-banner" role="region" aria-label="Preferências de cookies">
      {!custom ? (
        <>
          <p>
            Usamos cookies necessários para o funcionamento do site e, com a sua autorização, cookies opcionais
            {hasAnalytics || hasMarketing ? ', como mapas, vídeos e ferramentas de análise' : ' de conteúdos de terceiros, como o mapa do Google e vídeos do YouTube'}.{' '}
            <Link href="/politica-de-cookies">Política de Cookies</Link>
          </p>
          <div className="cookie-actions">
            <button type="button" className="btn btn-primary" onClick={() => commit({ functional: true, analytics: true, marketing: true })}>
              Aceitar todos
            </button>
            <button type="button" className="btn btn-outline" onClick={() => commit({ functional: false, analytics: false, marketing: false })}>
              Rejeitar opcionais
            </button>
            <button type="button" className="link-btn" onClick={() => setCustom(true)}>
              Personalizar
            </button>
          </div>
        </>
      ) : (
        <>
          <h2>Preferências de cookies</h2>
          <ul className="cookie-cats">
            <li>
              <div>
                <strong>Necessários</strong>
                <span>Guardam suas escolhas sobre cookies e mantêm o acesso ao painel administrativo. Sempre ativos.</span>
              </div>
              <span className="cookie-always">Sempre ativo</span>
            </li>
            <li>
              <label htmlFor="ck-functional">
                <strong>Conteúdo de terceiros</strong>
                <span>Exibe o mapa do Google Maps e vídeos do YouTube, que podem usar cookies próprios.</span>
              </label>
              <input id="ck-functional" type="checkbox" className="switch" checked={draft.functional} onChange={(e) => setDraft({ ...draft, functional: e.target.checked })} />
            </li>
            {hasAnalytics ? (
              <li>
                <label htmlFor="ck-analytics">
                  <strong>Análise</strong>
                  <span>Ajudam a entender, de forma agregada, como o site é usado.</span>
                </label>
                <input id="ck-analytics" type="checkbox" className="switch" checked={draft.analytics} onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })} />
              </li>
            ) : null}
            {hasMarketing ? (
              <li>
                <label htmlFor="ck-marketing">
                  <strong>Marketing</strong>
                  <span>Permitem medir campanhas e exibir anúncios relevantes em outras plataformas.</span>
                </label>
                <input id="ck-marketing" type="checkbox" className="switch" checked={draft.marketing} onChange={(e) => setDraft({ ...draft, marketing: e.target.checked })} />
              </li>
            ) : null}
          </ul>
          <div className="cookie-actions">
            <button type="button" className="btn btn-primary" onClick={() => commit(draft)}>
              Salvar preferências
            </button>
            <button type="button" className="btn btn-outline" onClick={() => commit({ functional: true, analytics: true, marketing: true })}>
              Aceitar todos
            </button>
            <Link href="/politica-de-cookies" className="link-btn">Política de Cookies</Link>
          </div>
        </>
      )}
    </section>
  );
}

/** Botão do rodapé para reabrir as preferências a qualquer momento. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_PREFS_EVENT))}>
      Preferências de Cookies
    </button>
  );
}
