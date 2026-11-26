import { getStock } from '@/lib/revendamais/stock';
import { listVideos, videosEnabled } from '@/lib/videos';
import { storageDriver } from '@/lib/storage';
import { formatDateTime } from '@/lib/format';
import { VehicleList } from './VehicleList';
import { SyncButton } from './SyncButton';
import { OrphanList } from './OrphanList';

export const metadata = { title: 'Veículos' };

export default async function AdminHome() {
  const [stock, enabled] = await Promise.all([getStock(), videosEnabled()]);
  const videos = enabled ? await listVideos() : [];
  const byId = new Map(videos.map((v) => [v.vehicleId, v]));
  const ids = new Set(stock.vehicles.map((v) => v.id));
  const orphans = videos.filter((v) => !ids.has(v.vehicleId));

  const items = stock.vehicles
    .map((v) => ({
      id: v.id,
      name: v.name,
      version: v.version,
      year: v.yearLabel,
      price: v.price,
      image: v.thumbs[0] ?? v.images[0] ?? null,
      slug: v.slug,
      hasVideo: byId.has(v.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Veículos sincronizados</h1>
          <p className="adm-muted">
            {stock.vehicles.length} veículos do Revenda Mais · {videos.length - orphans.length} com vídeo
            {stock.syncedAt ? ` · sincronizado em ${formatDateTime(stock.syncedAt)}` : ''}
            {stock.status === 'stale' ? ' · usando a última versão válida' : ''}
          </p>
        </div>
        <SyncButton />
      </div>

      {!enabled ? (
        <p className="adm-alert">
          Banco de dados não configurado. Defina DATABASE_URL para cadastrar vídeos (veja o README).
        </p>
      ) : null}
      {enabled && storageDriver() === 'none' ? (
        <p className="adm-alert adm-alert-info">
          Upload de arquivos desativado: configure STORAGE_DRIVER para enviar MP4. Enquanto isso, é possível usar links.
        </p>
      ) : null}
      {stock.status === 'unavailable' ? (
        <p className="adm-alert">Não foi possível carregar o estoque agora. Tente sincronizar novamente em alguns minutos.</p>
      ) : null}

      <VehicleList items={items} />

      {orphans.length ? (
        <OrphanList
          items={orphans.map((o) => ({ id: o.vehicleId, title: o.vehicleTitle ?? `Veículo ${o.vehicleId}`, since: o.orphanedAt }))}
          retentionDays={Number(process.env.VIDEO_ORPHAN_RETENTION_DAYS ?? 30)}
        />
      ) : null}
    </>
  );
}
