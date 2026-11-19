import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getStock } from '@/lib/revendamais/stock';
import { getVideo, videosEnabled } from '@/lib/videos';
import { storageDriver, MAX_VIDEO_MB } from '@/lib/storage';
import { formatPrice } from '@/lib/format';
import { VideoEditor } from './VideoEditor';

export default async function VehicleVideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stock = await getStock();
  const v = stock.vehicles.find((x) => x.id === id);
  if (!v) notFound();
  const enabled = await videosEnabled();
  const video = enabled ? await getVideo(id) : null;

  return (
    <>
      <Link href="/admin" className="adm-back">← Voltar para a lista</Link>
      <div className="adm-vehicle">
        <span className="adm-thumb lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {v.images[0] ? <img src={v.images[0]} alt="" /> : null}
        </span>
        <div>
          <h1>{v.fullName} {v.yearLabel}</h1>
          <p className="adm-muted">
            {formatPrice(v.price)} · ID Revenda Mais {v.id} ·{' '}
            <Link href={`/estoque/${v.slug}`} target="_blank" className="adm-link-inline">ver página no site</Link>
          </p>
        </div>
      </div>
      {!enabled ? (
        <p className="adm-alert">Banco de dados não configurado. Defina DATABASE_URL para cadastrar vídeos.</p>
      ) : (
        <VideoEditor
          vehicleId={v.id}
          vehicleName={v.name}
          fallbackPoster={v.images[0] ?? null}
          driver={storageDriver()}
          maxMb={MAX_VIDEO_MB}
          video={
            video
              ? { source: video.source, url: video.videoUrl, poster: video.posterUrl, updatedAt: video.updatedAt }
              : null
          }
        />
      )}
    </>
  );
}
