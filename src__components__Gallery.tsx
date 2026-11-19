'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconClose, IconExpand } from './Icons';
import { NoPhoto } from './VehicleCard';

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef<number | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const total = images.length;

  const go = useCallback((d: number) => setIndex((i) => (i + d + total) % total), [total]);

  useEffect(() => {
    thumbs.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [index]);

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
        <NoPhoto />
      </div>
    );
  }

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
        <Image
          key={images[index]}
          src={images[index]}
          alt={`${alt}, foto ${index + 1} de ${total}`}
          fill
          priority={index === 0}
          sizes="(max-width: 1024px) 100vw, 820px"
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
          {index + 1} / {total}
        </span>
      </div>
      {total > 1 ? (
        <div className="gallery-thumbs" ref={thumbs}>
          {images.map((src, i) => (
            <button key={src} type="button" data-i={i} aria-current={i === index} aria-label={`Ver foto ${i + 1}`} onClick={() => setIndex(i)}>
              <Image src={src} alt="" fill sizes="92px" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
      {zoom ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Fotos ampliadas" {...swipe}>
          <div className="lightbox-inner">
            <Image src={images[index]} alt={`${alt}, foto ${index + 1} de ${total}`} fill sizes="100vw" quality={85} />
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
            <span className="gallery-counter">{index + 1} / {total}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
