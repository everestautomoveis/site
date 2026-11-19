'use client';

import { useRef, useState } from 'react';
import { IconPlay } from './Icons';
import { allowFunctional, useConsent } from '@/lib/consent';

interface Props {
  source: 'upload' | 'url' | 'youtube';
  src: string;
  poster: string | null;
  title: string;
}

function youTubeId(url: string) {
  const m = url.match(/(?:shorts\/|embed\/|youtu\.be\/|[?&]v=)([\w-]{6,20})/);
  return m ? m[1] : null;
}

/**
 * Player vertical 9:16. Nada é baixado antes do toque do visitante
 * (preload="none") e o vídeo nunca inicia sozinho com áudio.
 */
export function VerticalVideo({ source, src, poster, title }: Props) {
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  const ytId = source === 'youtube' ? youTubeId(src) : null;
  const allowed = useConsent('functional');
  const [askConsent, setAskConsent] = useState(false);

  function play() {
    // Vídeos do YouTube só carregam com consentimento para conteúdo de terceiros
    if (ytId && !allowed) {
      setAskConsent(true);
      return;
    }
    setStarted(true);
    if (!ytId) {
      requestAnimationFrame(() => {
        ref.current?.play().catch(() => {
          /* o navegador exige novo toque: os controles ficam visíveis */
        });
      });
    }
  }

  if (failed) {
    return (
      <div className="reel" role="status">
        <div className="no-photo">
          <span>Não foi possível carregar o vídeo agora.</span>
        </div>
      </div>
    );
  }

  if (askConsent && !started) {
    return (
      <div className="reel">
        <div className="consent-placeholder">
          <p>Este vídeo é exibido pelo YouTube, que pode usar cookies. Deseja permitir conteúdo de terceiros?</p>
          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                allowFunctional();
                setAskConsent(false);
                setStarted(true);
              }}
            >
              Permitir e assistir
            </button>
            <a href={src} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
              Assistir no YouTube
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reel">
      {started && ytId ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
          title={`Vídeo: ${title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : null}

      {!ytId ? (
        <video
          ref={ref}
          src={started ? src : undefined}
          poster={poster ?? undefined}
          preload="none"
          playsInline
          controls={started}
          controlsList="nodownload"
          onError={() => started && setFailed(true)}
          aria-label={`Vídeo de apresentação: ${title}`}
        />
      ) : null}

      {!started ? (
        <button type="button" className="reel-cover" onClick={play} aria-label={`Reproduzir vídeo de apresentação: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {poster ? <img src={poster} alt="" loading="lazy" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
          <span className="reel-play">
            <IconPlay />
          </span>
          <span className="reel-caption">
            <small>Vídeo</small>
            {title}
          </span>
        </button>
      ) : null}
    </div>
  );
}
