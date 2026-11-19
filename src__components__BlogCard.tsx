import Link from 'next/link';
import type { Article } from '@/content/blog';
import { ArticleCover } from './ArticleCover';
import { IconArrow } from './Icons';

export function BlogCard({ article, headingLevel = 3 }: { article: Article; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const href = `/blog/${article.slug}`;
  return (
    <article className="blog-card">
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <ArticleCover article={article} />
      </Link>
      <div className="blog-card-body">
        <H>
          <Link href={href} className="card-link">
            {article.title}
          </Link>
        </H>
        <p>{article.excerpt}</p>
        <Link href={href} className="vehicle-card-cta" aria-label={`Ler artigo: ${article.title}`}>
          Ler artigo <IconArrow />
        </Link>
      </div>
    </article>
  );
}
