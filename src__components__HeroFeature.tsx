'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatPrice } from '@/lib/format';
import { RemoteImage } from './RemoteImage';

export interface HeroFeatureItem {
  slug: string;
  image: string;
  alt: string;
  label: string;
  name: string;
  sub: string;
  price: number;
}

/** Intervalo da alternância automática dos destaques da hero (ms). */
const ROTATE_MS = 10_000;

/**
 * Destaques da hero com alternância automática a cada 10 s.
 * Pausa com o mouse em cima, com foco do teclado e com a aba em segundo plano.
 */
export function HeroFeature({ items }: { items: HeroFeatureItem[] }) {
  const [index, setIndex] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (items.length < 2) return;
    const id = window.setInterval(() => {
      if (paused.current || document.hidden) return;
      setIndex((i) => (i + 1) % items.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [items.length]);

  // Pré-carrega a foto do próximo destaque para a troca ficar suave
  useEffect(() => {
    if (items.length < 2) return;
    const next = new window.Image();
    next.src = items[(index + 1) % items.length].image;
  }, [index, items]);

  if (!items.length) return null;
  const v = items[index];

  return (
    <Link
      href={`/estoque/${v.slug}`}
      className="hero-feature"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <div className="hero-feature-media">
        {/* Só a foto atual é carregada; a próxima é pré-carregada em segundo plano */}
        <RemoteImage
          key={v.slug}
          src={v.image}
          alt={v.alt}
          fill
          priority={index === 0}
          sizes="(max-width: 1240px) 45vw, 560px"
          className="hero-feature-slide is-active"
        />
      </div>
      <div className="hero-feature-info" aria-live="polite">
        <div>
          <span className="hero-feature-label">{v.label}</span>
          <h2>{v.name}</h2>
          <span className="hero-feature-sub">{v.sub}</span>
        </div>
        <span className="hero-feature-price">{formatPrice(v.price)}</span>
      </div>
    </Link>
  );
}
