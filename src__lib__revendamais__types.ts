/**
 * Estrutura real do feed JSON do Revenda Mais, inspecionada em 18/11/2026
 * (34 veículos publicados). Todos os campos podem vir vazios ou nulos,
 * por isso o tipo é permissivo e a normalização valida cada um.
 */
export interface RawFeed {
  file_date?: string; // "2026-11-18 11:29:05"
  vehicles?: RawVehicle[];
}

export interface RawVehicle {
  vehicle_id?: number | string; // identificador único e estável no Revenda Mais
  date?: string;
  last_update?: string; // "2026-09-09 16:34:04+00"
  title?: string;
  category?: string; // "AUTOMÓVEL" | "MOTO" ...
  description?: string; // texto livre com \r\n
  accessories?: string; // lista separada por vírgula
  make?: string;
  base_model?: string;
  body_type?: string | null;
  model?: string; // modelo completo com versão
  year?: number | string; // ano modelo
  fabric_year?: number | string; // ano de fabricação
  hp?: string;
  condition?: string;
  mileage?: string | number;
  fuel?: string;
  gear?: string;
  plate?: string; // NUNCA exibir
  doors?: number | string;
  color?: string;
  price?: string | number;
  promotion_price?: string | number;
  seller?: string;
  seller_cnpj?: string;
  phone?: string;
  location_country?: string;
  location_state?: string;
  location_city?: string;
  zip_code?: string;
  neighborhood?: string;
  location_street?: string;
  location_number?: string;
  chassi?: string; // NUNCA exibir
  motorization?: string;
  mvs?: string;
  url?: string;
  images?: string[];
  images_large?: string[];
  video?: string;
  fipe?: string;
  pericia?: string;
  destaque?: number | string;
  valor_fipe?: string | number;
  [key: string]: unknown;
}

export type CategoryKey = 'carro' | 'moto' | 'outro';

/** Veículo pronto para exibição. `raw` fica só no servidor. */
export interface Vehicle {
  id: string;
  slug: string;
  make: string;
  makeSlug: string;
  model: string; // modelo base, ex.: "Corolla"
  modelSlug: string;
  version: string; // ex.: "2.0 Altis 16V Flex 4P Automático"
  name: string; // "Toyota Corolla"
  fullName: string; // "Toyota Corolla 2.0 Altis 16V Flex 4P Automático"
  year: number | null; // ano modelo
  fabricYear: number | null;
  yearLabel: string; // "2017/2018"
  price: number;
  previousPrice: number | null; // quando há preço promocional menor
  mileage: number | null;
  fuel: string;
  transmission: string;
  color: string;
  doors: number | null;
  bodyType: string;
  category: CategoryKey;
  categoryLabel: string;
  engine: string;
  options: string[];
  notes: string[];
  images: string[]; // fotos grandes (1440 px), para galeria e destaque
  thumbs: string[]; // mesmas fotos em 640 px, mesma ordem, para cards e miniaturas
  featured: boolean; // campo "destaque" marcado no Revenda Mais
  inspection: string; // campo "pericia"
  updatedAt: string | null;
  raw: RawVehicle;
}

/** Versão enxuta e segura para componentes de cliente. */
export interface VehicleCardData {
  id: string;
  slug: string;
  make: string;
  model: string;
  version: string;
  name: string;
  yearLabel: string;
  price: number;
  previousPrice: number | null;
  mileage: number | null;
  transmission: string;
  fuel: string;
  image: string | null;
  imageCount: number;
  badge: string | null;
}

export type StockStatus = 'fresh' | 'stale' | 'unavailable';

export interface StockResult {
  vehicles: Vehicle[];
  status: StockStatus;
  /** Quando o site buscou o feed com sucesso pela última vez */
  syncedAt: string | null;
  /** Data informada pelo próprio arquivo do Revenda Mais */
  feedDate: string | null;
  rejected: number;
  error?: string;
  newIds: Set<string>;
}
