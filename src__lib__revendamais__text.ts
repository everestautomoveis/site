/**
 * Camada de apresentação de textos do Revenda Mais.
 *
 * O feed pode trazer textos em minúsculas, em MAIÚSCULAS ou em "Title Case"
 * gerado pelo sistema, quase sempre sem acentuação. Aqui só ajustamos a
 * forma de exibição:
 *  - acentos apenas em palavras inequívocas (dicionário fechado);
 *  - siglas e códigos preservados em maiúsculas (ABS, 16V, 4X4, LTZ...);
 *  - nomes de marca com a grafia oficial;
 *  - textos já escritos normalmente (caixa mista) não são alterados.
 *
 * Os dados originais continuam disponíveis em `vehicle.raw`.
 */

/** Palavras sem ambiguidade de acentuação. Chave sempre sem acento. */
const ACCENTS: Record<string, string> = {
  agua: 'água', alcool: 'álcool', apos: 'após', ate: 'até', automatico: 'automático',
  automatica: 'automática', automaticos: 'automáticos', automatizado: 'automatizado',
  automovel: 'automóvel', automoveis: 'automóveis', avaliacao: 'avaliação', braco: 'braço',
  caminhao: 'caminhão', cambio: 'câmbio', camera: 'câmera', cameras: 'câmeras',
  combustivel: 'combustível', condicao: 'condição', condicoes: 'condições',
  conservacao: 'conservação', confortavel: 'confortável', copia: 'cópia',
  desembacador: 'desembaçador', direcao: 'direção', disponivel: 'disponível',
  documentacao: 'documentação', duvida: 'dúvida', duvidas: 'dúvidas', economico: 'econômico',
  economica: 'econômica', eletrico: 'elétrico', eletrica: 'elétrica', eletricos: 'elétricos',
  eletricas: 'elétricas', eletronico: 'eletrônico', eletronica: 'eletrônica',
  eletronicos: 'eletrônicos', espaco: 'espaço', farois: 'faróis', funcao: 'função',
  furgao: 'furgão', hibrido: 'híbrido', hidraulica: 'hidráulica', hidraulico: 'hidráulico',
  historico: 'histórico', impecavel: 'impecável', injecao: 'injeção', lampada: 'lâmpada',
  leilao: 'leilão', manutencao: 'manutenção', mecanica: 'mecânica', mecanico: 'mecânico',
  multifuncao: 'multifunção', multimidia: 'multimídia', nao: 'não', otimo: 'ótimo',
  otima: 'ótima', pecas: 'peças', pericia: 'perícia', porem: 'porém', possivel: 'possível',
  potencia: 'potência', proprietario: 'proprietário', proprietaria: 'proprietária',
  radio: 'rádio', revisao: 'revisão', revisoes: 'revisões', seguranca: 'segurança',
  servico: 'serviço', servicos: 'serviços', tambem: 'também', tracao: 'tração',
  transferencia: 'transferência', unico: 'único', unica: 'única', utilitario: 'utilitário',
  utilitarios: 'utilitários', veiculo: 'veículo', veiculos: 'veículos', ja: 'já',
  conversivel: 'conversível', ultimo: 'último',
  ultima: 'última', numero: 'número', analise: 'análise', mao: 'mão', bau: 'baú',
  cacamba: 'caçamba', capo: 'capô', tecnologico: 'tecnológico', maquina: 'máquina',
};

/** Expressões compostas. Aplicadas sobre texto em minúsculas e sem acento. */
const B = '(?<![\\p{L}\\p{N}])';
const E = '(?![\\p{L}\\p{N}])';
const phrase = (p: string) => new RegExp(B + p + E, 'gu');
const PHRASES: Array<[RegExp, string]> = [
  [phrase('ar condicionado'), 'ar-condicionado'],
  [phrase('c[aâ]mera de r[eé]'), 'câmera de ré'],
  [phrase('marcha r[eé]'), 'marcha a ré'],
  [phrase('porta malas'), 'porta-malas'],
  [phrase('para choque'), 'para-choque'],
  [phrase('para choques'), 'para-choques'],
  [phrase('para brisa'), 'para-brisa'],
  [phrase('quebra sol'), 'quebra-sol'],
];

/** Siglas e códigos sempre em maiúsculas (comparação sem acento, minúscula). */
const ACRONYMS = new Set([
  'abs', 'ebd', 'esp', 'usb', 'ipva', 'dpvat', 'crlv', 'crv', 'dut', 'gnv', 'led', 'dvd',
  'gps', 'cd', 'mp3', 'tv', 'suv', 'awd', 'fwd', '4wd', 'cvt', 'fipe', 'cnh', 'atpv', 'bmw',
  'rs', 'gti', 'gli', 'tsi', 'tfsi', 'tdi', 'cdi', 'hdi', 'hgt', 'ltz', 'lt', 'ls', 'xei', 'gli',
  'xls', 'xlt', 'lxs', 'lxl', 'exl', 'ex', 'lx', 'dx', 'srv', 'sr', 'se', 'sel', 'gl', 'gls',
  'glx', 'gt', 'xre', 'cg', 'cb', 'xr', 'xt', 'ybr', 'fz', 'nx', 'adv', 'pcx', 'jac', 'byd',
  'gwm', 'ram', 'gm', 'vw', 'hb', 'at', 'mt', 'amt', 'tcr', 'mpi', 'mi', 'tb', 'cs', 'cd',
  'ac', 'dh', 'sd4', 'td4', 'si', 'srx', 'sx', 'gx', 'lx', 'ltd', 'xl', 'xle', 'nb',
  'cab', 'cd4', 'hp', 'cv', 'km', 'kms',
]);

/** Palavras curtas que devem ficar em formato de título (não são siglas). */
const SHORT_TITLE: Record<string, string> = {
  gol: 'Gol', uno: 'Uno', fox: 'Fox', ka: 'Ka', fit: 'Fit', one: 'One', new: 'New',
  aut: 'Aut', max: 'Max', kia: 'Kia', top: 'Top', neo: 'Neo', way: 'Way', zen: 'Zen',
  life: 'Life', mob: 'Mob', cab: 'Cab', van: 'Van', duo: 'Duo', km: 'km', kms: 'km',
  fan: 'Fan', joy: 'Joy', pop: 'Pop', cup: 'Cup', sol: 'Sol', ego: 'Ego', ion: 'Ion',
};

/** Grafias usadas só em nomes de modelo (não em frases). */
const NAME_ONLY: Record<string, string> = { up: 'up!' };

/** Palavras que ficam minúsculas no meio de frases e nomes. */
const LOWER_WORDS = new Set([
  'a', 'o', 'as', 'os', 'e', 'de', 'da', 'do', 'das', 'dos', 'com', 'sem', 'para', 'por',
  'em', 'no', 'na', 'nos', 'nas', 'ao', 'à', 'ou', 'um', 'uma',
]);

/** Grafia oficial de marcas. */
const MAKES: Record<string, string> = {
  'alfa romeo': 'Alfa Romeo', audi: 'Audi', bmw: 'BMW', byd: 'BYD', 'caoa chery': 'Caoa Chery',
  chery: 'Chery', chevrolet: 'Chevrolet', gm: 'Chevrolet', 'gm - chevrolet': 'Chevrolet',
  citroen: 'Citroën', dafra: 'Dafra', dodge: 'Dodge', ducati: 'Ducati', fiat: 'Fiat',
  ford: 'Ford', gwm: 'GWM', 'harley-davidson': 'Harley-Davidson', honda: 'Honda',
  hyundai: 'Hyundai', iveco: 'Iveco', jac: 'JAC', jaguar: 'Jaguar', jeep: 'Jeep',
  kawasaki: 'Kawasaki', kia: 'Kia', 'kia motors': 'Kia', 'land rover': 'Land Rover',
  lexus: 'Lexus', lifan: 'Lifan', 'mercedes-benz': 'Mercedes-Benz', 'mercedes benz': 'Mercedes-Benz',
  mini: 'MINI', mitsubishi: 'Mitsubishi', nissan: 'Nissan', peugeot: 'Peugeot',
  porsche: 'Porsche', ram: 'RAM', renault: 'Renault', smart: 'smart', subaru: 'Subaru',
  suzuki: 'Suzuki', toyota: 'Toyota', triumph: 'Triumph', troller: 'Troller',
  volkswagen: 'Volkswagen', vw: 'Volkswagen', 'vw - volkswagen': 'Volkswagen', volvo: 'Volvo',
  yamaha: 'Yamaha', shineray: 'Shineray', haojue: 'Haojue', royal: 'Royal',
  'royal enfield': 'Royal Enfield', 'bmw motorrad': 'BMW Motorrad',
};

/** Grafias especiais de modelos (chave em minúsculas). Amplie quando surgir um caso. */
const MODEL_OVERRIDES: Record<string, string> = {
  't-cross': 'T-Cross', 'hr-v': 'HR-V', 'cr-v': 'CR-V', 'wr-v': 'WR-V', 'zr-v': 'ZR-V',
  'up!': 'up!', 'hb20': 'HB20', 'hb20s': 'HB20S', 'hb20x': 'HB20X', 'ix35': 'ix35',
  'c4': 'C4', 'c3': 'C3', 'e-tron': 'e-tron', 'ecosport': 'EcoSport', 'ka+': 'Ka+',
  'flexstart': 'FlexStart', 'mobi': 'Mobi', 'cr-z': 'CR-Z', 'rav4': 'RAV4', 'sw4': 'SW4',
  'q3': 'Q3', 'a3': 'A3', 'a4': 'A4', 'x1': 'X1',
};

export function stripAccents(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Chave de comparação: minúsculas, sem acento, só letras/números. */
export function compareKey(s: string) {
  return stripAccents(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const LETTER = /\p{L}/u;
const UPPER = /\p{Lu}/u;
const LOWER = /\p{Ll}/u;

function letters(s: string) {
  return [...s].filter((c) => LETTER.test(c));
}

/** Texto "gritado" (só maiúsculas) ou todo em minúsculas. */
export function isMonoCase(s: string) {
  const l = letters(s);
  if (l.length === 0) return false;
  return l.every((c) => UPPER.test(c)) || l.every((c) => LOWER.test(c));
}

/** Todas as palavras com inicial maiúscula (padrão gerado por sistemas). */
function isSystemTitleCase(s: string) {
  const words = s.split(/\s+/).filter((w) => LETTER.test(w));
  if (words.length < 2) return false;
  return words.every((w) => {
    const first = [...w].find((c) => LETTER.test(c)) ?? '';
    return UPPER.test(first) || LOWER_WORDS.has(w.toLowerCase());
  });
}

function capitalize(w: string) {
  const i = [...w].findIndex((c) => LETTER.test(c));
  if (i < 0) return w;
  const chars = [...w];
  chars[i] = chars[i].toUpperCase();
  return chars.join('');
}

function applyPhrases(lower: string) {
  let out = lower;
  for (const [re, rep] of PHRASES) out = out.replace(re, rep);
  return out;
}

/** Normaliza um token (palavra) já em minúsculas. */
function wordForm(token: string, mode: 'name' | 'sentence'): string {
  const m = token.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}!]*)$/u);
  if (!m) return token;
  const [, pre, core, post] = m;
  if (!core) return token;
  const key = stripAccents(core.toLowerCase());

  if (MODEL_OVERRIDES[key]) return pre + MODEL_OVERRIDES[key] + post;
  // Códigos com números (16V, 4X4, 1.6, AT6, SD4) ficam em maiúsculas
  if (/\d/.test(core)) return pre + core.toUpperCase() + post;
  // Palavras compostas com hífen: trata cada parte
  if (/[-+/]/.test(core) && core.length > 2) {
    return pre + core.split(/([-+/])/).map((p) => (/^[-+/]$/.test(p) || !p ? p : wordForm(p, mode))).join('') + post;
  }
  if (ACRONYMS.has(key)) return pre + (key === 'km' || key === 'kms' ? 'km' : core.toUpperCase()) + post;
  if (SHORT_TITLE[key]) return pre + SHORT_TITLE[key] + post;
  const accented = ACCENTS[key] ?? core.toLowerCase();
  if (mode === 'sentence') {
    // Letras soltas em frases ficam como estão; siglas desconhecidas de 2-3
    // consoantes (sem vogal) ficam em maiúsculas.
    if (key.length <= 3 && !/[aeiou]/.test(key)) return pre + core.toUpperCase() + post;
    return pre + accented + post;
  }
  // mode 'name': nomes de modelos e versões
  if (NAME_ONLY[key]) return pre + NAME_ONLY[key] + post.replace(/^!/, '');
  if (LOWER_WORDS.has(key)) return pre + key + post;
  if (key.length <= 3) return pre + core.toUpperCase() + post;
  return pre + capitalize(accented) + post;
}

/** Nome de marca para exibição. */
export function formatMake(raw: string) {
  const key = stripAccents(raw.trim().toLowerCase());
  if (MAKES[key]) return MAKES[key];
  return raw
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((w) => wordForm(w, 'name'))
    .join(' ');
}

/** Modelo e versão: preserva siglas e códigos; só melhora palavras comuns. */
export function formatModel(raw: string) {
  const s = raw.trim().replace(/\s+/g, ' ');
  if (!s) return '';
  if (!isMonoCase(s)) return s; // já escrito à mão: não mexe
  const lowered = applyPhrases(s.toLowerCase());
  return lowered
    .split(' ')
    .map((w) => wordForm(w, 'name'))
    .join(' ');
}

/**
 * Linha de texto livre (descrição, observação, opcional).
 * Só reescreve quando o texto está em caixa única ou em "Title Case" de sistema.
 */
export function formatSentence(raw: string, properNouns: string[] = []) {
  const s = raw.trim().replace(/[ \t]+/g, ' ');
  if (!s) return '';
  // Sigla isolada vinda do sistema, ex.: "Abs" → "ABS"
  if (!/\s/.test(s) && ACRONYMS.has(compareKey(s))) return s.toUpperCase();
  if (!isMonoCase(s) && !isSystemTitleCase(s)) return s;

  const nouns = new Map<string, string>();
  for (const n of properNouns) {
    for (const part of n.split(/\s+/)) {
      const k = compareKey(part);
      if (k && k.length > 2 && !/\d/.test(k)) nouns.set(k, capitalize(part.toLowerCase()));
    }
  }
  for (const [k, v] of Object.entries(MAKES)) if (!k.includes(' ')) nouns.set(k, v);

  const lowered = applyPhrases(s.toLowerCase());
  let out = lowered
    .split(' ')
    .map((w) => {
      const k = compareKey(w);
      if (nouns.has(k) && !ACRONYMS.has(k)) {
        return w.replace(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), nouns.get(k)!);
      }
      return wordForm(w, 'sentence');
    })
    .join(' ');
  // Maiúscula no início e após pontuação final
  out = out.replace(/^([^\p{L}\p{N}]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase());
  out = out.replace(/([.!?]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
  return out;
}

export function formatColor(raw: string) {
  const s = raw.trim();
  if (!s) return '';
  return formatSentence(s.toLowerCase());
}

const FUEL: Record<string, string> = {
  flex: 'Flex', gasolina: 'Gasolina', diesel: 'Diesel', alcool: 'Álcool', etanol: 'Etanol',
  gnv: 'GNV', eletrico: 'Elétrico', hibrido: 'Híbrido', 'gasolina e gnv': 'Gasolina e GNV',
  'flex e gnv': 'Flex e GNV', 'tetra fuel': 'Tetrafuel', tetrafuel: 'Tetrafuel',
};
export function formatFuel(raw: string) {
  const k = stripAccents(raw.trim().toLowerCase());
  return FUEL[k] ?? formatSentence(raw);
}

const GEAR: Record<string, string> = {
  automatico: 'Automático', manual: 'Manual', cvt: 'CVT', automatizado: 'Automatizado',
  'automatizada': 'Automatizado', 'semi-automatico': 'Semiautomático', 'dupla embreagem': 'Dupla embreagem',
};
export function formatGear(raw: string) {
  const k = stripAccents(raw.trim().toLowerCase());
  return GEAR[k] ?? formatSentence(raw);
}

const BODY: Record<string, string> = {
  sedan: 'Sedan', seda: 'Sedan', hatch: 'Hatch', suv: 'SUV', utilitario: 'Utilitário',
  furgao: 'Furgão', picape: 'Picape', pickup: 'Picape', 'pick-up': 'Picape', minivan: 'Minivan',
  perua: 'Perua', 'station wagon': 'Perua', conversivel: 'Conversível', coupe: 'Cupê',
  cupe: 'Cupê', street: 'Street', custom: 'Custom', trail: 'Trail', scooter: 'Scooter',
  naked: 'Naked', esportiva: 'Esportiva', touring: 'Touring', 'big trail': 'Big Trail',
  van: 'Van', caminhao: 'Caminhão', crossover: 'Crossover',
};
export function formatBody(raw: string | null | undefined) {
  if (!raw) return '';
  const k = stripAccents(raw.trim().toLowerCase());
  return BODY[k] ?? capitalize(formatSentence(raw.toLowerCase()));
}

export function slugify(s: string) {
  return stripAccents(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}
