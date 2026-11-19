/**
 * WhatsApp comercial oficial da Everest. ÚNICO local de configuração.
 * Somente números: 55 (Brasil) + DDD + número. Ex.: 5541999999999
 * Não use o telefone fixo da loja aqui, a menos que ele tenha WhatsApp ativo.
 */
export const WHATSAPP_NUMBER = '554133761919';

/** Mensagem dos botões gerais (cabeçalho, botão flutuante, rodapé, contato). */
export const GENERAL_MESSAGE = 'Olá! Vim pelo site da Everest Automóveis e gostaria de conversar com um consultor.';

export interface VehicleMessageData {
  make?: string | null;
  model?: string | null;
  version?: string | null;
  year?: number | string | null;
}

/**
 * Mensagem por veículo, montada com os dados reais do estoque.
 * Campos ausentes são omitidos sem quebrar a frase.
 */
export function vehicleMessage(v: VehicleMessageData) {
  const name = [v.make, v.model, v.version]
    .map((s) => (s == null ? '' : String(s).trim()))
    .filter(Boolean)
    .join(' ');
  const year = v.year == null ? '' : String(v.year).trim();
  if (!name && !year) return GENERAL_MESSAGE;
  const subject = name ? `o ${name}${year ? `, ano ${year}` : ''}` : `o veículo ano ${year}`;
  return `Olá! Vim pelo site da Everest Automóveis e gostaria de saber mais informações sobre ${subject}.`;
}

const digits = (s: string) => s.replace(/\D/g, '');

/** Link oficial wa.me com o texto codificado. Retorna null se o número não estiver configurado. */
export function whatsappUrl(message: string = GENERAL_MESSAGE) {
  const n = digits(WHATSAPP_NUMBER);
  if (n.length < 12) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

/**
 * Comunidade Everest no WhatsApp (grupo). Canal de relacionamento, separado
 * do WhatsApp comercial: não substitui os botões de atendimento.
 */
export const COMMUNITY_URL = 'https://chat.whatsapp.com/HDDYk8CMGY244YHRGh5rG0?s=cl&p=i&iam=2';
