'use client';

import Image, { type ImageProps } from 'next/image';
import { useState, type ReactNode } from 'react';

/**
 * Foto vinda do Revenda Mais. Se o arquivo não carregar, mostra o conteúdo de
 * reserva no lugar do ícone de imagem quebrada.
 */
export function RemoteImage({ fallback = null, onFail, ...props }: ImageProps & { fallback?: ReactNode; onFail?: () => void }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    <Image
      {...props}
      alt={props.alt}
      onError={() => {
        setFailed(true);
        onFail?.();
      }}
    />
  );
}
