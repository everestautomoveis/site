'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Efeito discreto de entrada ao rolar. Respeita "reduzir movimento". */
export function Reveal({ children, className = '', delay = false }: { children: ReactNode; className?: string; delay?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // já visível: não anima
    el.classList.add('reveal-pending');
    if (delay) el.classList.add('reveal-delay');
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('is-visible');
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
