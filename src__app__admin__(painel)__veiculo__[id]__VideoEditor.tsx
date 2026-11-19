'use client';

import { useActionState, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { VerticalVideo } from '@/components/VerticalVideo';
import { formatDateTime } from '@/lib/format';
import {
  deleteVideoAction,
  removePosterAction,
  savePosterAction,
  saveUploadedVideoAction,
  saveVideoUrlAction,
  type ActionState,
} from '../../../actions';

interface Props {
  vehicleId: string;
  vehicleName: string;
  fallbackPoster: string | null;
  driver: 's3' | 'local' | 'none';
  maxMb: number;
  video: { source: 'upload' | 'url' | 'youtube'; url: string; poster: string | null; updatedAt: string } | null;
}

type Kind = 'video' | 'poster';

function xhrUpload(method: 'PUT' | 'POST', url: string, file: File, onProgress: (p: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(parseError(xhr.responseText) || `Falha no envio (${xhr.status})`)));
    xhr.onerror = () => reject(new Error('Conexão interrompida durante o envio'));
    xhr.send(file);
  });
}

function parseError(text: string) {
  try {
    return JSON.parse(text).error as string;
  } catch {
    return '';
  }
}

async function uploadFile(driver: Props['driver'], vehicleId: string, kind: Kind, file: File, onProgress: (p: number) => void) {
  if (driver === 's3') {
    const res = await fetch('/api/admin/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vehicleId, kind, type: file.type, size: file.size }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Não foi possível iniciar o envio');
    await xhrUpload('PUT', data.url, file, onProgress);
    return data.key as string;
  }
  const text = await xhrUpload('POST', `/api/admin/upload?vehicleId=${encodeURIComponent(vehicleId)}&kind=${kind}`, file, onProgress);
  return JSON.parse(text).key as string;
}

export function VideoEditor({ vehicleId, vehicleName, fallbackPoster, driver, maxMb, video }: Props) {
  const router = useRouter();
  const canUpload = driver !== 'none';
  const [tab, setTab] = useState<'upload' | 'url'>(canUpload ? 'upload' : 'url');
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState<ActionState>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const posterRef = useRef<HTMLInputElement>(null);
  const [urlState, urlAction, urlPending] = useActionState<ActionState, FormData>(async (prev, form) => {
    const r = await saveVideoUrlAction(prev, form);
    if (r.ok) router.refresh();
    return r;
  }, {});

  async function handleFile(kind: Kind, file: File | undefined) {
    if (!file) return;
    setStatus({});
    if (kind === 'video') {
      if (file.type !== 'video/mp4') return setStatus({ error: 'Selecione um arquivo MP4.' });
      if (file.size > maxMb * 1024 * 1024) return setStatus({ error: `O vídeo precisa ter até ${maxMb} MB.` });
    } else {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setStatus({ error: 'Selecione uma imagem JPG, PNG ou WebP.' });
      if (file.size > 8 * 1024 * 1024) return setStatus({ error: 'A imagem precisa ter até 8 MB.' });
    }
    try {
      setProgress(0);
      const key = await uploadFile(driver, vehicleId, kind, file, setProgress);
      const r = kind === 'video' ? await saveUploadedVideoAction(vehicleId, key) : await savePosterAction(vehicleId, key);
      setStatus(r);
      if (r.ok) router.refresh();
    } catch (err) {
      setStatus({ error: err instanceof Error ? err.message : 'Falha no envio.' });
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = '';
      if (posterRef.current) posterRef.current.value = '';
    }
  }

  const busy = progress !== null || pending || urlPending;
  const msg = status.error || status.message ? status : urlState;

  return (
    <div className="adm-editor">
      <section className="adm-card adm-preview">
        <h2>Prévia</h2>
        {video ? (
          <>
            <VerticalVideo source={video.source} src={video.url} poster={video.poster ?? fallbackPoster} title={vehicleName} key={video.url + (video.poster ?? '')} />
            <p className="adm-muted" style={{ marginTop: 12 }}>
              {video.source === 'upload' ? 'Arquivo enviado' : video.source === 'youtube' ? 'YouTube' : 'Link de vídeo'} · atualizado em {formatDateTime(video.updatedAt)}
            </p>
          </>
        ) : (
          <div className="adm-empty">Nenhum vídeo cadastrado. A seção &quot;Conheça este carro de perto&quot; não aparece no site.</div>
        )}
      </section>

      <section className="adm-card">
        <h2>{video ? 'Substituir vídeo' : 'Adicionar vídeo'}</h2>
        <p className="adm-muted">Formato vertical 9:16, como os Reels. O vídeo não inicia sozinho no site.</p>

        <div className="adm-seg" role="tablist" style={{ margin: '16px 0' }}>
          <button type="button" role="tab" aria-selected={tab === 'upload'} aria-pressed={tab === 'upload'} disabled={!canUpload} onClick={() => setTab('upload')}>
            Enviar MP4
          </button>
          <button type="button" role="tab" aria-selected={tab === 'url'} aria-pressed={tab === 'url'} onClick={() => setTab('url')}>
            Usar link
          </button>
        </div>

        {tab === 'upload' && canUpload ? (
          <div className="adm-drop">
            <input ref={fileRef} id="video-file" type="file" accept="video/mp4" className="sr-only" disabled={busy} onChange={(e) => handleFile('video', e.target.files?.[0])} />
            <label htmlFor="video-file" className="btn btn-primary btn-lg btn-block" aria-disabled={busy}>
              {busy && progress !== null ? `Enviando… ${progress}%` : 'Escolher vídeo MP4'}
            </label>
            <p className="adm-muted">Até {maxMb} MB. Pelo celular, você pode escolher um vídeo da galeria.</p>
            {progress !== null ? (
              <div className="adm-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${progress}%` }} />
              </div>
            ) : null}
          </div>
        ) : null}

        {tab === 'url' ? (
          <form action={urlAction} className="adm-form">
            <input type="hidden" name="vehicleId" value={vehicleId} />
            <div className="field">
              <label htmlFor="video-url">Link do vídeo</label>
              <input id="video-url" name="url" type="url" inputMode="url" className="input" required placeholder="https://… .mp4 ou link do YouTube Shorts" />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {urlPending ? 'Salvando…' : 'Salvar link'}
            </button>
            <p className="adm-muted">Aceita link direto para arquivo .mp4 (https) ou link do YouTube/YouTube Shorts.</p>
          </form>
        ) : null}

        {msg.error ? <p className="adm-error" role="alert">{msg.error}</p> : null}
        {msg.message ? <p className="adm-ok" role="status">{msg.message}</p> : null}
      </section>

      {video ? (
        <section className="adm-card">
          <h2>Capa do vídeo</h2>
          <p className="adm-muted">{video.poster ? 'Capa personalizada em uso.' : 'Sem capa própria: o site usa a primeira foto do veículo.'}</p>
          <div className="adm-actions">
            {canUpload ? (
              <>
                <input ref={posterRef} id="poster-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => handleFile('poster', e.target.files?.[0])} />
                <label htmlFor="poster-file" className="btn btn-outline" aria-disabled={busy}>
                  {video.poster ? 'Trocar capa' : 'Enviar capa'}
                </label>
              </>
            ) : null}
            {video.poster ? (
              <button type="button" className="btn btn-outline" disabled={busy} onClick={() => start(async () => { setStatus(await removePosterAction(vehicleId)); router.refresh(); })}>
                Usar foto do veículo
              </button>
            ) : null}
          </div>
        </section>
      ) : null}

      {video ? (
        <section className="adm-card adm-danger">
          <h2>Excluir vídeo</h2>
          {!confirmDelete ? (
            <button type="button" className="btn btn-outline" onClick={() => setConfirmDelete(true)}>Excluir vídeo deste veículo</button>
          ) : (
            <div className="adm-actions">
              <span>O vídeo sai do site e o arquivo enviado é apagado. Confirmar?</span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    setStatus(await deleteVideoAction(vehicleId));
                    setConfirmDelete(false);
                    router.refresh();
                  })
                }
              >
                Sim, excluir
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setConfirmDelete(false)}>Cancelar</button>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
