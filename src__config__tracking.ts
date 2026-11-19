/**
 * Ferramentas de análise e publicidade. ÚNICO local de configuração.
 * Hoje nenhuma está instalada: os campos ficam vazios e nada é carregado.
 * Ao preencher um ID (variável de ambiente), a ferramenta passa a ser carregada
 * SOMENTE depois do consentimento correspondente, e as políticas e o banner
 * passam a listá-la automaticamente.
 */
// Acesso literal a process.env.NEXT_PUBLIC_*: é o que o Next embute no código do navegador.
const clean = (v: string | undefined) => (v ?? '').trim();

export const tracking = {
  /** Google Tag Manager, ex.: GTM-XXXXXXX (consentimento: análise ou marketing) */
  gtmId: clean(process.env.NEXT_PUBLIC_GTM_ID),
  /** Google Analytics 4, ex.: G-XXXXXXXXXX (consentimento: análise). Ignorado se houver GTM. */
  gaId: clean(process.env.NEXT_PUBLIC_GA_ID),
  /** Google Ads, ex.: AW-XXXXXXXXX (consentimento: marketing). Ignorado se houver GTM. */
  adsId: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID),
  /** Meta Pixel (Facebook/Instagram), somente números (consentimento: marketing) */
  metaPixelId: clean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
};

export const hasAnalytics = Boolean(tracking.gtmId || tracking.gaId);
export const hasMarketing = Boolean(tracking.gtmId || tracking.adsId || tracking.metaPixelId);

/** Lista legível das ferramentas ativas, usada nas políticas. */
export function activeTools() {
  const t: Array<{ name: string; category: 'analytics' | 'marketing'; purpose: string }> = [];
  if (tracking.gtmId) t.push({ name: 'Google Tag Manager', category: 'analytics', purpose: 'gerenciar o carregamento das demais tags, respeitando o consentimento' });
  if (tracking.gaId && !tracking.gtmId) t.push({ name: 'Google Analytics 4', category: 'analytics', purpose: 'medir visitas e o uso das páginas de forma agregada' });
  if (tracking.adsId && !tracking.gtmId) t.push({ name: 'Google Ads', category: 'marketing', purpose: 'medir conversões e exibir anúncios relevantes' });
  if (tracking.metaPixelId) t.push({ name: 'Meta Pixel (Facebook e Instagram)', category: 'marketing', purpose: 'medir campanhas e exibir anúncios relevantes nas plataformas da Meta' });
  return t;
}

/** Versão das políticas. Ao mudar, o banner é exibido de novo para todos. */
export const CONSENT_VERSION = '2026-11-19';
export const POLICIES_UPDATED_AT = '19 de novembro de 2026';
