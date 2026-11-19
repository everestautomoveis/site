import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Block } from '@/content/blog';

/** Converte [texto](/caminho) em links internos. Links externos são ignorados. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <Link key={m.index} href={m[2]}>
        {m[1]}
      </Link>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return <h2 key={i}>{b.text}</h2>;
          case 'h3':
            return <h3 key={i}>{b.text}</h3>;
          case 'ul':
            return <ul key={i}>{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>;
          case 'ol':
            return <ol key={i}>{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>;
          case 'callout':
            return (
              <aside key={i} className="callout">
                <p>{inline(b.text)}</p>
              </aside>
            );
          default:
            return <p key={i}>{inline(b.text)}</p>;
        }
      })}
    </>
  );
}

export function plainText(blocks: Block[]) {
  return blocks
    .map((b) => ('text' in b ? b.text : b.items.join(' ')))
    .join(' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

