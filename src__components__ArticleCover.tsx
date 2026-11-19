import type { Article } from '@/content/blog';

/** Capas gráficas próprias (SVG), sem fotos de banco de imagens. */
export function ArticleCover({ article, showTag = true }: { article: Article; showTag?: boolean }) {
  return (
    <div className="cover" aria-hidden>
      <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`g-${article.cover}`} cx="78%" cy="30%" r="70%">
            <stop offset="0" stopColor="#e60023" stopOpacity="0.32" />
            <stop offset="1" stopColor="#090909" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill="#090909" />
        <rect width="800" height="450" fill={`url(#g-${article.cover})`} />
        {article.cover === 'timing' && (
          <g fill="none" stroke="#c5c8cc" strokeWidth="2">
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={110 + (i % 4) * 150} y={70 + Math.floor(i / 4) * 105} width="120" height="80" rx="10" opacity={i === 6 ? 1 : 0.22} stroke={i === 6 ? '#e60023' : '#c5c8cc'} />
            ))}
            <text x="590" y="295" fill="#fff" stroke="none" fontSize="34" fontWeight="800" fontFamily="system-ui" textAnchor="middle">2027</text>
          </g>
        )}
        {article.cover === 'checklist' && (
          <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(230 ${85 + i * 72})`} opacity={i === 3 ? 0.35 : 1}>
                <rect width="40" height="40" rx="9" stroke="#c5c8cc" />
                {i < 3 ? <path d="M10 21l7 7 13-15" stroke="#e60023" /> : null}
                <rect x="64" y="14" width={i % 2 ? 230 : 300} height="12" rx="6" fill="#c5c8cc" stroke="none" opacity="0.28" />
              </g>
            ))}
          </g>
        )}
        {article.cover === 'gearbox' && (
          <g fill="none" stroke="#c5c8cc" strokeWidth="6" strokeLinecap="round">
            <path d="M260 120v210M380 120v210M500 120v210M260 225h240" opacity="0.45" />
            {[
              [260, 120], [260, 330], [380, 120], [380, 330], [500, 120], [500, 330],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="16" fill="#090909" stroke={i === 2 ? '#e60023' : '#c5c8cc'} />
            ))}
            <g transform="translate(600 150)">
              <rect width="70" height="150" rx="35" stroke="#e60023" />
              <text x="35" y="60" fill="#fff" stroke="none" fontSize="26" fontWeight="800" fontFamily="system-ui" textAnchor="middle">D</text>
              <text x="35" y="110" fill="#c5c8cc" stroke="none" fontSize="22" fontWeight="700" fontFamily="system-ui" textAnchor="middle" opacity="0.6">N</text>
            </g>
          </g>
        )}
      </svg>
      {showTag ? <span className="cover-tag">{article.category}</span> : null}
    </div>
  );
}
