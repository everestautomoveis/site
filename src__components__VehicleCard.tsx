import Image from 'next/image';
import { RemoteImage } from './RemoteImage';
import Link from 'next/link';
import type { VehicleCardData } from '@/lib/revendamais/types';
import { formatKm, formatPrice } from '@/lib/format';
import { IconArrow, IconCalendar, IconCamera, IconGauge, IconGear } from './Icons';
import mark from '../../public/brand/everest-mountain-mark.webp';

export function NoPhoto({ label = 'Fotos em breve' }: { label?: string }) {
  return (
    <div className="no-photo">
      <Image src={mark} alt="" sizes="140px" />
      <span>{label}</span>
    </div>
  );
}

export function VehicleCard({ v, priority = false, headingLevel = 3 }: { v: VehicleCardData; priority?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  // URL estável: o final é sempre o vehicle_id do Revenda Mais
  const href = `/estoque/${v.slug}`;
  return (
    <article className="vehicle-card">
      <Link href={href} className="vehicle-card-media" tabIndex={-1} aria-hidden="true">
        {v.badge ? <span className="vehicle-card-badge">{v.badge}</span> : null}
        {v.image ? (
          <RemoteImage
            src={v.image}
            alt={`${v.name} ${v.version} ${v.yearLabel}`.trim()}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
            priority={priority}
            loading={priority ? undefined : 'lazy'}
            fallback={<NoPhoto />}
          />
        ) : (
          <NoPhoto />
        )}
        {v.imageCount > 1 ? (
          <span className="vehicle-card-photos">
            <IconCamera /> {v.imageCount}
          </span>
        ) : null}
      </Link>
      <div className="vehicle-card-body">
        <span className="vehicle-card-make">{v.make}</span>
        <H>
          <Link href={href} className="card-link">
            {v.model}
          </Link>
        </H>
        {v.version ? <p className="vehicle-card-version">{v.version}</p> : null}
        <ul className="spec-row" aria-label="Resumo">
          {v.yearLabel ? <li><IconCalendar /> {v.yearLabel}</li> : null}
          <li><IconGauge /> {formatKm(v.mileage)}</li>
          {v.transmission ? <li><IconGear /> {v.transmission}</li> : null}
        </ul>
        <div className="vehicle-card-foot">
          <div>
            {v.previousPrice ? <span className="price-old">{formatPrice(v.previousPrice)}</span> : null}
            <span className="price">{formatPrice(v.price)}</span>
          </div>
          <Link href={href} className="vehicle-card-cta" aria-label={`Ver detalhes: ${v.name} ${v.yearLabel}`.trim()}>
            Ver detalhes <IconArrow />
          </Link>
        </div>
      </div>
    </article>
  );
}
