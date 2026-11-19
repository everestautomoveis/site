'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatPrice } from '@/lib/format';

interface Item {
  id: string;
  name: string;
  version: string;
  year: string;
  price: number;
  image: string | null;
  slug: string;
  hasVideo: boolean;
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function VehicleList({ items }: { items: Item[] }) {
  const [q, setQ] = useState('');
  const [show, setShow] = useState<'all' | 'with' | 'without'>('all');
  const list = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    return items.filter((i) => {
      if (show === 'with' && !i.hasVideo) return false;
      if (show === 'without' && i.hasVideo) return false;
      const hay = norm(`${i.name} ${i.version} ${i.year} ${i.id}`);
      return terms.every((t) => hay.includes(t));
    });
  }, [items, q, show]);

  return (
    <section>
      <div className="adm-tools">
        <input type="search" className="input" placeholder="Buscar por modelo, versão ou ano" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar veículo" />
        <div className="adm-seg" role="group" aria-label="Filtrar por vídeo">
          {(['all', 'with', 'without'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)}>
              {k === 'all' ? 'Todos' : k === 'with' ? 'Com vídeo' : 'Sem vídeo'}
            </button>
          ))}
        </div>
      </div>
      <ul className="adm-list">
        {list.map((i) => (
          <li key={i.id}>
            <Link href={`/admin/veiculo/${i.id}`} className="adm-row">
              <span className="adm-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {i.image ? <img src={i.image} alt="" loading="lazy" /> : null}
              </span>
              <span className="adm-row-text">
                <strong>{i.name} {i.year}</strong>
                <span>{i.version || 'Versão não informada'} · {formatPrice(i.price)}</span>
              </span>
              <span className={`adm-badge ${i.hasVideo ? 'on' : ''}`}>{i.hasVideo ? 'Com vídeo' : 'Sem vídeo'}</span>
            </Link>
          </li>
        ))}
        {!list.length ? <li className="adm-muted" style={{ padding: 20 }}>Nenhum veículo encontrado.</li> : null}
      </ul>
    </section>
  );
}
