'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteVideoAction } from '../actions';
import { formatDateTime } from '@/lib/format';

export function OrphanList({ items, retentionDays }: { items: Array<{ id: string; title: string; since: string | null }>; retentionDays: number }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <section className="adm-card" style={{ marginTop: 32 }}>
      <h2>Vídeos de veículos que saíram do estoque</h2>
      <p className="adm-muted">
        Estes vídeos não aparecem no site. {retentionDays > 0 ? `São excluídos automaticamente ${retentionDays} dias depois da saída do veículo.` : ''}
      </p>
      <ul className="adm-list" style={{ marginTop: 12 }}>
        {items.map((o) => (
          <li key={o.id} className="adm-row">
            <span className="adm-row-text">
              <strong>{o.title}</strong>
              <span>Fora do estoque desde {formatDateTime(o.since) || 'data não registrada'}</span>
            </span>
            <button
              type="button"
              className="btn btn-outline"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await deleteVideoAction(o.id);
                  router.refresh();
                })
              }
            >
              Excluir
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
