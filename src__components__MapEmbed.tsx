'use client';

import { useEffect, useRef, useState } from 'react';
import { allowFunctional, useConsent } from '@/lib/consent';
import { IconPin } from './Icons';

/**
 * Mapa do Google. Só é carregado com consentimento para conteúdo de terceiros
 * (o Google Maps usa cookies próprios) e quando se aproxima da tela.
 * Sem consentimento, oferece abrir no Google Maps ou permitir o mapa.
 */
export function MapEmbed({ src, title, directionsUrl, className = 'location-map' }: { src: string; title: string; directionsUrl: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const allowed = useConsent('functional');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) return setNear(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={{ position: 'relative' }}>
      {allowed && near ? (
        <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
      ) : (
        <div className="consent-placeholder">
          <IconPin width={32} height={32} style={{ color: 'var(--red)' }} />
          <p>O mapa é fornecido pelo Google Maps, que pode usar cookies. Para exibi-lo aqui, permita conteúdo de terceiros.</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={allowFunctional}>
              Mostrar mapa
            </button>
            <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
              Abrir no Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
