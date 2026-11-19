import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ArticleBody } from '@/components/ArticleBody';
import { ArticleCover } from '@/components/ArticleCover';
import { BlogCard } from '@/components/BlogCard';
import { JsonLd } from '@/components/JsonLd';
import { articles, getArticle } from '@/content/blog';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { site, whatsappLink } from '@/config/site';

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.description, path: `/blog/${a.slug}`, type: 'article' });
}

export default async function ArticlePage({ params }: { params: Params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const others = articles.filter((x) => x.slug !== a.slug).slice(0, 2);
  const wa = whatsappLink();
  const url = `${site.url}/blog/${a.slug}`;

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 64 }}>
        <div className="container">
          <Breadcrumbs items={[{ name: 'Blog', href: '/blog' }, { name: a.title, href: `/blog/${a.slug}` }]} />
          <h1>{a.title}</h1>
          <p>{a.description}</p>
          <div className="article-meta">
            <span>{a.category}</span>
            <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time>
            <span>{a.readingMinutes} min de leitura</span>
          </div>
        </div>
      </section>
      <article className="article">
        <div className="container">
          <div className="article-cover">
            <ArticleCover article={a} showTag={false} />
          </div>
          <div className="article-body" style={{ marginTop: 40 }}>
            <ArticleBody blocks={a.body} />
          </div>
          <aside className="article-cta">
            <h2>{a.cta.title}</h2>
            <p>{a.cta.text}</p>
            <div className="actions">
              <Link href={a.cta.href} className="btn btn-primary">{a.cta.label}</Link>
              {wa ? <a href={wa} className="btn btn-ghost-light" target="_blank" rel="noopener noreferrer">Falar com a equipe</a> : null}
            </div>
          </aside>
        </div>
      </article>
      <section className="section section-light" aria-labelledby="mais">
        <div className="container">
          <div className="section-head"><h2 id="mais">Continue lendo</h2></div>
          <div className="blog-grid">
            {others.map((o) => <BlogCard key={o.slug} article={o} />)}
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.description,
          datePublished: a.publishedAt,
          dateModified: a.updatedAt ?? a.publishedAt,
          mainEntityOfPage: url,
          url,
          inLanguage: 'pt-BR',
          author: { '@type': 'Organization', name: site.name, url: site.url },
          publisher: { '@id': `${site.url}/#empresa` },
          image: `${site.url}/og-default.jpg`,
        }}
      />
    </>
  );
}
