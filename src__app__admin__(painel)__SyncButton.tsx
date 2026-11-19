'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { syncNowAction } from '../actions';

export function SyncButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const router = useRouter();
  return (
    <div className="adm-sync">
      <button
        type="button"
        className="btn btn-dark"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await syncNowAction();
            setMsg({ ok: r.ok, text: r.message ?? r.error ?? '' });
            router.refresh();
          })
        }
      >
        {pending ? 'Sincronizando…' : 'Sincronizar agora'}
      </button>
      {msg ? <span className={msg.ok ? 'adm-ok' : 'adm-error'} role="status">{msg.text}</span> : null}
    </div>
  );
}
