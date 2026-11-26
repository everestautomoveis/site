'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconClose, IconExpand } from './Icons';
import { NoPhoto } from './VehicleCard';
import { RemoteImage } from './RemoteImage';

/**
 * Galeria do veículo.
 * - Foto principal e tela cheia: versão 1440 px do Revenda Mais.
 * - Miniaturas: versão 640 px (mesma foto), bem mais leve.
 * - Foto que não carrega sai da galeria, sem ícone de imagem quebrada.
 */
export function Gallery({ images, thumbs = [], alt }: { images: string[]; thumbs?: string[]; alt: string }) {
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const list = useMemo(
    () => images.map((src, i) => ({ src, thumb: thumbs[i] || src })).filter((p) => !failed.has(p.src)),
    [images, thumbs, failed],
  );
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef<number | null>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const total = list.length;
  const current = Math.min(index, Math.max(total - 1, 0));

  const markFailed = useCallback((src: string) => setFailed((f) => new Set(f).add(src)), []);
  const go = useCallback((d: number) => setIndex((i) => (Math.min(i, total - 1) + d + total) % total), [total]);

  useEffect(() => {
    thumbsRef.current?.querySelector<HTMLElement>(`[data-i="${current}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [current]);

  // Pré-carrega a próxima foto para a navegação ficar instantânea
  useEffect(() => {
    if (total < 2) return;
    const next = list[(current + 1) % total];
    const img = new window.Image();
    img.src = next.src;
  }, [current, list, total]);

  useEffect(() => {
    if (!zoom) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(false);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [zoom, go]);

  if (!total) {
    return (
      <div className="gallery-main">
        <NoPhoto label={images.length ? 'Fotos indisponíveis no momento' : 'Fotos em breve'} />
      </div>
    );
  }

  const photo = list[current];
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  return (
    <div className="gallery" aria-roledescription="galeria" aria-label={`Fotos de ${alt}`}>
      <div className="gallery-main" {...swipe}>
        <RemoteImage
          key={photo.src}
          src={photo.src}
          alt={`${alt}, foto ${current + 1} de ${total}`}
          fill
          priority={current === 0}
          sizes="(max-width: 1024px) 100vw, 820px"
          onFail={() => markFailed(photo.src)}
        />
        {total > 1 ? (
          <>
            <button type="button" className="gallery-nav prev" onClick={() => go(-1)} aria-label="Foto anterior">
              <IconChevronLeft />
            </button>
            <button type="button" className="gallery-nav next" onClick={() => go(1)} aria-label="Próxima foto">
              <IconChevronRight />
            </button>
          </>
        ) : null}
        <button type="button" className="gallery-expand" onClick={() => setZoom(true)}>
          <IconExpand /> Ampliar
        </button>
        <span className="gallery-counter" aria-live="polite">
          {current + 1} / {total}
        </span>
      </div>
      {total > 1 ? (
        <div className="gallery-thumbs" ref={thumbsRef}>
          {list.map((p, i) => (
            <button key={p.src} type="button" data-i={i} aria-current={i === current} aria-label={`Ver foto ${i + 1}`} onClick={() => setIndex(i)}>
              <RemoteImage src={p.thumb} alt="" fill sizes="92px" loading="lazy" onFail={() => markFailed(p.src)} />
            </button>
          ))}
        </div>
      ) : null}
      {zoom ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Fotos ampliadas" {...swipe}>
          <div className="lightbox-inner">
            <RemoteImage key={photo.src} src={photo.src} alt={`${alt}, foto ${current + 1} de ${total}`} fill sizes="100vw" onFail={() => markFailed(photo.src)} />
            <button type="button" className="lightbox-close" onClick={() => setZoom(false)} aria-label="Fechar" autoFocus>
              <IconClose />
            </button>
            {total > 1 ? (
              <>
                <button type="button" className="gallery-nav prev" onClick={() => go(-1)} aria-label="Foto anterior">
                  <IconChevronLeft />
                </button>
                <button type="button" className="gallery-nav next" onClick={() => go(1)} aria-label="Próxima foto">
                  <IconChevronRight />
                </button>
              </>
            ) : null}
            <span className="gallery-counter">{current + 1} / {total}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
