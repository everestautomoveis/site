# Everest Automóveis | Site com estoque Revenda Mais

Next.js 16 (App Router), TypeScript, CSS próprio, sem bibliotecas visuais pesadas.

## Rodar localmente

```bash
npm install
cp .env.example .env.local      # preencha o que for necessário
npm run admin:hash -- "uma-senha-forte"   # cole as 2 linhas geradas no .env.local
npm run dev                     # http://localhost:3000
npm test                        # testes da normalização e dos filtros
```

## Integração Revenda Mais

**Estrutura real do feed** (inspecionada em 18/11/2026, 34 veículos): objeto `{ file_date, vehicles[] }`.
Campos usados: `vehicle_id` (identificador), `make`, `base_model`, `model` (modelo + versão), `year`
(ano modelo), `fabric_year`, `price`, `promotion_price`, `mileage`, `fuel`, `gear`, `color`, `doors`,
`body_type`, `category` (AUTOMÓVEL/MOTO), `motorization`, `accessories` (lista por vírgula),
`description` (texto livre), `images_large`/`images`, `destaque`, `pericia`, `last_update`.

- **Acesso:** o endpoint responde sem autenticação e redireciona `http` → `https`. A consulta é feita
  no servidor (`src/lib/revendamais/stock.ts`), então CORS do navegador não se aplica.
- **Publicação:** o site exibe exatamente o que está no JSON. Não há segunda regra de publicação.
  Veículos sem identificador, marca, modelo ou preço são ignorados e registrados em log.
- **Sincronização:** o feed é consultado no máximo a cada `STOCK_CACHE_SECONDS` (padrão 30 min).
  O cron `/api/stock/sync` (configurado em `vercel.json` para o minuto 10 de cada hora) força a
  atualização e revalida as páginas. Exige `Authorization: Bearer $CRON_SECRET`.
  Em VPS: `10 * * * * curl -s -H "Authorization: Bearer SEU_SEGREDO" https://SEU_SITE/api/stock/sync`
- **Remoção:** veículo fora do feed sai da listagem e do sitemap; a URL responde 404 com página útil.
- **Falhas:** timeout, HTTP de erro, JSON inválido ou feed vazio mantêm a última versão válida
  (memória + banco). Sem nenhuma versão salva, o visitante vê uma mensagem amigável.
- **Textos:** `src/lib/revendamais/text.ts` ajusta caixa e acentos apenas na exibição, com dicionário
  fechado de termos automotivos. Siglas e códigos (ABS, 16V, LTZ, 4X4) são preservados; textos já
  escritos normalmente não são alterados. O original fica em `vehicle.raw`.
- **Privacidade:** placa e chassi nunca são exibidos nem enviados ao navegador; trechos rotulados
  como placa/chassi/renavam são removidos das descrições.
- **Etiquetas:** "Destaque" = campo `destaque` marcado no Revenda Mais. "Novidade" = veículo que
  apareceu no feed há menos de `STOCK_NEW_BADGE_DAYS` dias (a primeira sincronização é tratada como
  base, sem etiqueta).
- **Quilometragem `1`** é tratada como não informada ("Consulte").

## Vídeos verticais

Painel em `/admin` (login com `ADMIN_USER` + senha). Lista os veículos sincronizados e permite
adicionar, substituir ou excluir o vídeo 9:16 e a capa de cada um.

- Associação pelo `vehicle_id` do feed, gravada no banco (`vehicle_videos`). Independente do Revenda Mais.
- Aceita upload de MP4 (com armazenamento configurado) ou link: arquivo `.mp4` direto (https) ou YouTube/Shorts.
- Na página do veículo, a seção "Conheça este carro de perto" só aparece com vídeo cadastrado.
  Nada é baixado antes do toque (`preload="none"`) e não há reprodução automática.
- Se o veículo sai do feed, o vídeo deixa de ser público e fica como órfão no painel; é apagado após
  `VIDEO_ORPHAN_RETENTION_DAYS`. Um novo anúncio recebe outro `vehicle_id` e nunca herda o vídeo.

## Publicação

| Hospedagem | Banco (`DATABASE_URL`) | Vídeos (`STORAGE_DRIVER`) |
|---|---|---|
| Vercel / serverless | PostgreSQL (Neon, Supabase) | `s3` (Cloudflare R2 ou AWS S3) |
| VPS com disco | `pglite:./data/pglite` ou PostgreSQL | `local` |

Para R2/S3, libere CORS do bucket para `PUT` a partir do domínio do site e informe
`S3_PUBLIC_BASE_URL` (URL pública do bucket). Uploads diretos para o bucket evitam o limite de corpo
das funções serverless.

## Antes de publicar (pendências de conteúdo)

- WhatsApp: número único em `src/config/whatsapp.ts` (`WHATSAPP_NUMBER`), junto com as mensagens geral e por veículo.
- Instagram, horário de funcionamento, e-mail e coordenadas: preencher só após confirmação.
- Logo institucional: `public/brand/everest-logo.webp` (cabeçalho e rodapé) e `everest-logo.png` (dados estruturados).
- Comunidade Everest: imagem em `public/brand/comunidade-everest.webp`; link do grupo em `src/config/whatsapp.ts`.
- Fotografia da hero (opcional): coloque em `public/hero/` e informe `NEXT_PUBLIC_HERO_IMAGE`.
  Sem ela, a hero mostra o veículo em destaque do próprio estoque.
- Política de privacidade: modelo base, recomenda-se revisão jurídica.
- `NEXT_PUBLIC_SITE_URL` com o domínio final (canonical, sitemap e Open Graph dependem dele).

## Estrutura

```
src/lib/revendamais/  types, normalize (mapeamento), text (apresentação), stock (sync/cache), query (filtros)
src/lib/db/           banco (PostgreSQL ou PGlite) com migrações automáticas
src/lib/videos.ts     cadastro de vídeos   src/lib/storage.ts  S3/local
src/app/(site)/       páginas públicas     src/app/admin/      painel
src/content/blog.ts   artigos do blog
tests/                testes (fixture apenas para teste, nunca carregada pelo site)
```

## Privacidade e cookies (LGPD)

- Páginas: `/politica-de-privacidade` e `/politica-de-cookies` (`/privacidade` redireciona).
- Banner de consentimento: `src/components/CookieConsent.tsx`. Preferência salva no navegador
  (`everest_cookie_consent`); reaberta pelo link "Preferências de Cookies" no rodapé.
- Hoje nenhuma ferramenta de análise ou publicidade está instalada. Para ativar, preencha
  `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID` ou `NEXT_PUBLIC_META_PIXEL_ID`
  e gere um novo build: a ferramenta só carrega após o consentimento (Google Consent Mode v2 incluso)
  e as políticas passam a listá-la automaticamente. Ao mudar ferramentas, altere `CONSENT_VERSION`
  em `src/config/tracking.ts` para pedir o consentimento de novo.
- Google Maps e vídeos do YouTube só carregam com autorização de "Conteúdo de terceiros".
- Dados da empresa para as políticas: `privacy` em `src/config/site.ts`.
