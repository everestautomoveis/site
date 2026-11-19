import { GENERAL_MESSAGE, whatsappUrl } from './whatsapp';
/**
 * Dados institucionais da Everest Automóveis.
 *
 * Regra do projeto: nada aqui pode ser inventado. Campos vazios simplesmente
 * não aparecem no site. Endereço, telefone e CNPJ abaixo são os mesmos
 * publicados pela própria loja no feed do Revenda Mais (campos seller,
 * seller_cnpj, phone, location_*), conferidos em 18/11/2026.
 */

const env = (key: string) => (process.env[key] ?? '').trim();

function digits(value: string) {
  return value.replace(/\D/g, '');
}

export const site = {
  name: 'Everest Automóveis',
  shortName: 'Everest',
  url: (env('NEXT_PUBLIC_SITE_URL') || 'http://localhost:3000').replace(/\/$/, ''),
  locale: 'pt_BR',

  legalName: 'Everest Automóveis',
  cnpj: '76787068000124',

  /** Telefone fixo exibido no site (do feed: "41 33761919") */
  phone: digits(env('NEXT_PUBLIC_PHONE') || '4133761919'),
  email: env('NEXT_PUBLIC_EMAIL'),
  instagram: 'https://www.instagram.com/everestautomoveis_/',

  address: {
    street: 'Rua Coronel Luiz José dos Santos',
    number: '2760',
    neighborhood: 'Boqueirão',
    city: 'Curitiba',
    state: 'PR',
    stateName: 'Paraná',
    zip: '81670400',
    country: 'BR',
  },

  /** Horário de funcionamento (confirmado pela loja). Usado na home, contato, rodapé e dados estruturados. */
  businessHours: [
    { days: 'Segunda a sexta-feira', time: '08h30 às 18h00', schema: { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '18:00' } },
    { days: 'Sábado', time: '08h30 às 13h00', schema: { dayOfWeek: ['Saturday'], opens: '08:30', closes: '13:00' } },
    { days: 'Domingo', time: 'Fechado', schema: null },
  ],

  /** Coordenadas para o mapa e dados estruturados. Opcional. */
  geo: env('NEXT_PUBLIC_GEO') ? env('NEXT_PUBLIC_GEO').split(',').map(Number) : null,

  /** Bairros/cidades atendidos para SEO local, separados por vírgula. */
  areaServed: (env('NEXT_PUBLIC_AREA_SERVED') || 'Curitiba')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  /** Imagem da hero. Coloque uma fotografia em /public/hero/ e informe o caminho. */
  heroImage: env('NEXT_PUBLIC_HERO_IMAGE'),
} as const;

export function formatPhone(d: string) {
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 12 || d.length === 13) return formatPhone(d.slice(2));
  return d;
}

export function formatCnpj(d: string) {
  return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

/** Linhas de horário em texto, ex.: "Sábado: 08h30 às 13h00" */
export function hoursLines() {
  return site.businessHours.map((h) => `${h.days}: ${h.time}`);
}

/** Destino oficial da loja no Google Maps (endereço cadastrado em `site.address`). */
export function mapsQuery() {
  const a = site.address;
  return `${site.name}, ${a.street}, ${a.number} - ${a.neighborhood}, ${a.city} - ${a.state}, ${a.zip.replace(/^(\d{5})(\d{3})$/, '$1-$2')}`;
}

export function mapsDirectionsUrl() {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQuery())}`;
}

export function mapsEmbedUrl() {
  return `https://www.google.com/maps?q=${encodeURIComponent(mapsQuery())}&z=17&output=embed`;
}

export function fullAddress() {
  const a = site.address;
  return `${a.street}, ${a.number} | ${a.neighborhood}, ${a.city}/${a.state}`;
}

/** Atalho para o link do WhatsApp. O número fica em src/config/whatsapp.ts. */
export function whatsappLink(message?: string) {
  return whatsappUrl(message ?? GENERAL_MESSAGE);
}

export const nav = [
  { href: '/', label: 'Início' },
  { href: '/estoque', label: 'Estoque' },
  { href: '/sobre', label: 'Sobre nós' },
  { href: '/blog', label: 'Blog' },
  { href: '/contato', label: 'Contato' },
];

/** Redes sociais oficiais. Único local de configuração (cabeçalho, rodapé, seção da home e SEO). */
export const socials = [
  { id: 'instagram', label: 'Instagram', handle: '@everestautomoveis_', href: 'https://www.instagram.com/everestautomoveis_/' },
  { id: 'tiktok', label: 'TikTok', handle: '@everestautomoveis', href: 'https://www.tiktok.com/@everestautomoveis' },
  { id: 'facebook', label: 'Facebook', handle: 'everestautomoveis', href: 'https://www.facebook.com/everestautomoveis/' },
] as const;

export type SocialId = (typeof socials)[number]['id'];

/**
 * Dados para as políticas (LGPD). Preencha após confirmação com a empresa.
 * Campos vazios simplesmente não aparecem nos textos.
 */
export const privacy = {
  /** Razão social completa conforme o CNPJ */
  legalName: '',
  /** E-mail para solicitações de privacidade (titulares de dados) */
  email: '',
  /** Nome do encarregado pelo tratamento de dados (DPO), se houver */
  dpoName: '',
};
