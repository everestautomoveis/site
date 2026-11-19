import Link from 'next/link';
import { site } from '@/config/site';
import { JsonLd } from './JsonLd';

export interface Crumb {
  name: string;
  href: string;
}

export function Breadcrumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  const all = [{ name: 'Início', href: '/' }, ...items];
  return (
    <nav aria-label="Você está em" className={`breadcrumbs${light ? ' on-light' : ''}`}>
      <ol>
        {all.map((c, i) => (
          <li key={c.href}>
            {i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            item: `${site.url}${c.href === '/' ? '' : c.href}`,
          })),
        }}
      />
    </nav>
  );
}
