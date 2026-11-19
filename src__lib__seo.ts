import type { Metadata } from 'next';
import { site, socials } from '@/config/site';
import type { Vehicle } from './revendamais/types';

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  noindex?: boolean;
  type?: 'website' | 'article';
}): Metadata {
  const url = `${site.url}${opts.path === '/' ? '' : opts.path}`;
  const images = opts.image ? [{ url: opts.image }] : [{ url: `${site.url}/og-default.jpg`, width: 1200, height: 630 }];
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: opts.type ?? 'website',
      url,
      title: opts.title,
      description: opts.description,
      siteName: site.name,
      locale: site.locale,
      images,
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description },
  };
}

/** Empresa (AutoDealer) apenas com dados confirmados. */
export function dealerJsonLd() {
  const a = site.address;
  const sameAs = socials.map((s) => s.href);
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': `${site.url}/#empresa`,
    name: site.name,
    url: site.url,
    logo: `${site.url}/brand/everest-logo.png`,
    image: `${site.url}/og-default.jpg`,
    taxID: site.cnpj,
    ...(site.phone ? { telephone: `+55${site.phone}` } : {}),
    ...(site.email ? { email: site.email } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${a.street}, ${a.number}`,
      addressLocality: a.city,
      addressRegion: a.state,
      postalCode: a.zip,
      addressCountry: a.country,
    },
    ...(site.geo ? { geo: { '@type': 'GeoCoordinates', latitude: site.geo[0], longitude: site.geo[1] } } : {}),
    areaServed: site.areaServed.map((name) => ({ '@type': 'City', name })),
    openingHoursSpecification: site.businessHours
      .filter((h) => h.schema)
      .map((h) => ({ '@type': 'OpeningHoursSpecification', ...h.schema })),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function vehicleJsonLd(v: Vehicle, url: string) {
  const fuel = v.fuel;
  return {
    '@context': 'https://schema.org',
    '@type': v.category === 'moto' ? 'Motorcycle' : 'Car',
    name: `${v.fullName} ${v.yearLabel}`.trim(),
    url,
    brand: { '@type': 'Brand', name: v.make },
    model: v.model,
    ...(v.version ? { vehicleConfiguration: v.version } : {}),
    ...(v.year ? { vehicleModelDate: String(v.year) } : {}),
    ...(v.fabricYear ? { productionDate: String(v.fabricYear) } : {}),
    ...(v.mileage !== null ? { mileageFromOdometer: { '@type': 'QuantitativeValue', value: v.mileage, unitCode: 'KMT' } } : {}),
    ...(fuel ? { fuelType: fuel } : {}),
    ...(v.transmission ? { vehicleTransmission: v.transmission } : {}),
    ...(v.color ? { color: v.color } : {}),
    ...(v.doors ? { numberOfDoors: v.doors } : {}),
    ...(v.bodyType ? { bodyType: v.bodyType } : {}),
    itemCondition: 'https://schema.org/UsedCondition',
    image: v.images.slice(0, 6),
    offers: {
      '@type': 'Offer',
      price: v.price,
      priceCurrency: 'BRL',
      availability: 'https://schema.org/InStock',
      url,
      seller: { '@id': `${site.url}/#empresa` },
    },
  };
}
