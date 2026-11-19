import { Breadcrumbs } from '@/components/Breadcrumbs';
import { BlogCard } from '@/components/BlogCard';
import { articles } from '@/content/blog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Everest Blog: dicas para comprar seu carro',
  description: 'Dicas e informações para ajudar você a fazer uma boa escolha na compra do seu próximo carro.',
  path: '/blog',
});

export default function BlogPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Blog', href: '/blog' }]} />
          <h1>Everest Blog</h1>
          <p>Dicas e informações para ajudar você a fazer uma boa escolha.</p>
        </div>
      </section>
      <section className="section">
        <div className="container blog-grid">
          {articles.map((a) => (
            <BlogCard key={a.slug} article={a} headingLevel={2} />
          ))}
        </div>
      </section>
    </>
  );
}
