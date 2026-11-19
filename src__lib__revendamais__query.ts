import type { Vehicle } from './types.ts';
import { compareKey, slugify } from './text.ts';

/** Filtros aceitos na URL de /estoque. Todos opcionais. */
export interface StockFilters {
  q?: string;
  tipo?: string; // carro | moto | outro
  marca?: string; // slug
  modelo?: string; // slug
  preco?: string; // "min-max" em reais; vazio de um lado = aberto
  ano_min?: number;
  ano_max?: number;
  km_max?: number;
  cambio?: string; // slug
  combustivel?: string; // slug
  carroceria?: string; // slug
  cor?: string; // slug
  ordem?: SortKey;
}

export type SortKey = 'relevancia' | 'menor-preco' | 'maior-preco' | 'mais-novo' | 'mais-antigo' | 'menor-km';

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'relevancia', label: 'Destaques' },
  { value: 'menor-preco', label: 'Menor preço' },
  { value: 'maior-preco', label: 'Maior preço' },
  { value: 'mais-novo', label: 'Ano mais novo' },
  { value: 'mais-antigo', label: 'Ano mais antigo' },
  { value: 'menor-km', label: 'Menor quilometragem' },
];

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const posInt = (v: string | undefined) => {
  const n = v ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
};

export function parseFilters(sp: Params): StockFilters {
  const ordem = one(sp.ordem) as SortKey | undefined;
  return {
    q: one(sp.q)?.slice(0, 80),
    tipo: one(sp.tipo),
    marca: one(sp.marca),
    modelo: one(sp.modelo),
    preco: one(sp.preco),
    ano_min: posInt(one(sp.ano_min)),
    ano_max: posInt(one(sp.ano_max)),
    km_max: posInt(one(sp.km_max)),
    cambio: one(sp.cambio),
    combustivel: one(sp.combustivel),
    carroceria: one(sp.carroceria),
    cor: one(sp.cor),
    ordem: SORT_OPTIONS.some((o) => o.value === ordem) ? ordem : undefined,
  };
}

export function parsePriceRange(v?: string): [number | null, number | null] {
  if (!v) return [null, null];
  const [a, b] = v.split('-');
  const min = a ? Number(a) : NaN;
  const max = b ? Number(b) : NaN;
  return [Number.isFinite(min) && min > 0 ? min : null, Number.isFinite(max) && max > 0 ? max : null];
}

export function filterVehicles(list: Vehicle[], f: StockFilters, ignore?: keyof StockFilters): Vehicle[] {
  const [pMin, pMax] = parsePriceRange(f.preco);
  const q = f.q ? compareKey(f.q) : '';
  const terms = q.split(' ').filter(Boolean);
  return list.filter((v) => {
    if (ignore !== 'tipo' && f.tipo && v.category !== f.tipo) return false;
    if (ignore !== 'marca' && f.marca && v.makeSlug !== f.marca) return false;
    if (ignore !== 'modelo' && f.modelo && v.modelSlug !== f.modelo) return false;
    if (ignore !== 'preco' && pMin !== null && v.price < pMin) return false;
    if (ignore !== 'preco' && pMax !== null && v.price > pMax) return false;
    if (ignore !== 'ano_min' && f.ano_min && (v.year ?? 0) < f.ano_min) return false;
    if (ignore !== 'ano_max' && f.ano_max && (v.year ?? 0) > f.ano_max) return false;
    if (ignore !== 'km_max' && f.km_max && (v.mileage === null || v.mileage > f.km_max)) return false;
    if (ignore !== 'cambio' && f.cambio && slugify(v.transmission) !== f.cambio) return false;
    if (ignore !== 'combustivel' && f.combustivel && slugify(v.fuel) !== f.combustivel) return false;
    if (ignore !== 'carroceria' && f.carroceria && slugify(v.bodyType) !== f.carroceria) return false;
    if (ignore !== 'cor' && f.cor && slugify(v.color) !== f.cor) return false;
    if (terms.length) {
      const hay = compareKey(`${v.fullName} ${v.yearLabel} ${v.color} ${v.fuel} ${v.transmission}`);
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

export function sortVehicles(list: Vehicle[], sort: SortKey = 'relevancia'): Vehicle[] {
  const arr = [...list];
  const byDate = (v: Vehicle) => (v.updatedAt ? Date.parse(v.updatedAt) || 0 : 0);
  switch (sort) {
    case 'menor-preco':
      return arr.sort((a, b) => a.price - b.price);
    case 'maior-preco':
      return arr.sort((a, b) => b.price - a.price);
    case 'mais-novo':
      return arr.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.price - a.price);
    case 'mais-antigo':
      return arr.sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || a.price - b.price);
    case 'menor-km':
      return arr.sort((a, b) => (a.mileage ?? Infinity) - (b.mileage ?? Infinity));
    default:
      // Destaques marcados no Revenda Mais, depois com fotos, depois atualizados recentemente
      return arr.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.images.length > 0) - Number(a.images.length > 0) ||
          byDate(b) - byDate(a),
      );
  }
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

function facet(list: Vehicle[], key: (v: Vehicle) => [string, string] | null): FacetOption[] {
  const map = new Map<string, FacetOption>();
  for (const v of list) {
    const kv = key(v);
    if (!kv || !kv[0]) continue;
    const cur = map.get(kv[0]);
    if (cur) cur.count++;
    else map.set(kv[0], { value: kv[0], label: kv[1], count: 1 });
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}

export interface Facets {
  tipos: FacetOption[];
  marcas: FacetOption[];
  modelos: FacetOption[];
  cambios: FacetOption[];
  combustiveis: FacetOption[];
  carrocerias: FacetOption[];
  cores: FacetOption[];
  anos: number[];
  precos: FacetOption[];
}

/**
 * Opções de filtro calculadas a partir do estoque real. Cada grupo considera
 * os demais filtros ativos, para nunca oferecer uma combinação sem resultado.
 */
export function buildFacets(all: Vehicle[], f: StockFilters): Facets {
  const scope = (ignore: keyof StockFilters) => filterVehicles(all, f, ignore);
  const years = [...new Set(all.map((v) => v.year).filter((y): y is number => !!y))].sort((a, b) => b - a);
  return {
    tipos: facet(scope('tipo'), (v) => [v.category, v.category === 'carro' ? 'Carros' : v.category === 'moto' ? 'Motos' : 'Outros']),
    marcas: facet(scope('marca'), (v) => [v.makeSlug, v.make]),
    modelos: f.marca ? facet(scope('modelo'), (v) => [v.modelSlug, v.model]) : [],
    cambios: facet(scope('cambio'), (v) => (v.transmission ? [slugify(v.transmission), v.transmission] : null)),
    combustiveis: facet(scope('combustivel'), (v) => (v.fuel ? [slugify(v.fuel), v.fuel] : null)),
    carrocerias: facet(scope('carroceria'), (v) => (v.bodyType ? [slugify(v.bodyType), v.bodyType] : null)),
    cores: facet(scope('cor'), (v) => (v.color ? [slugify(v.color), v.color] : null)),
    anos: years,
    precos: priceBuckets(scope('preco')),
  };
}

const BOUNDS = [30_000, 50_000, 70_000, 100_000, 150_000, 200_000, 300_000];

const brl = (n: number) => `R$ ${(n / 1000).toLocaleString('pt-BR')} mil`;

/** Faixas de preço fixas, exibindo só as que têm veículos no estoque atual. */
export function priceBuckets(list: Vehicle[]): FacetOption[] {
  const edges = [0, ...BOUNDS, Infinity];
  const out: FacetOption[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const min = edges[i];
    const max = edges[i + 1];
    const count = list.filter((v) => v.price > min && v.price <= max).length;
    if (!count) continue;
    const value = `${min || ''}-${Number.isFinite(max) ? max : ''}`;
    const label = min === 0 ? `Até ${brl(max)}` : !Number.isFinite(max) ? `Acima de ${brl(min)}` : `${brl(min)} a ${brl(max)}`;
    out.push({ value, label, count });
  }
  return out;
}

/** Dados compactos para a busca da hero (marca → modelos → faixas de preço). */
export function heroSearchData(all: Vehicle[]) {
  const makes = facet(all, (v) => [v.makeSlug, v.make]);
  const models: Record<string, FacetOption[]> = {};
  for (const m of makes) models[m.value] = facet(all.filter((v) => v.makeSlug === m.value), (v) => [v.modelSlug, v.model]);
  const prices = all.map((v) => ({ make: v.makeSlug, model: v.modelSlug, price: v.price }));
  return { makes, models, prices, buckets: priceBuckets(all) };
}

export function relatedVehicles(all: Vehicle[], current: Vehicle, limit = 4): Vehicle[] {
  const others = all.filter((v) => v.id !== current.id && v.images.length > 0);
  const score = (v: Vehicle) =>
    (v.category === current.category ? 4 : 0) +
    (v.makeSlug === current.makeSlug ? 2 : 0) +
    (v.bodyType && v.bodyType === current.bodyType ? 2 : 0) +
    (Math.abs(v.price - current.price) / Math.max(current.price, 1) < 0.25 ? 3 : 0);
  return others.sort((a, b) => score(b) - score(a) || a.price - b.price).slice(0, limit);
}

export function filtersToSearch(f: StockFilters, patch: Partial<StockFilters> = {}) {
  const merged = { ...f, ...patch };
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) {
    if (v === undefined || v === null || v === '' || (k === 'ordem' && v === 'relevancia')) continue;
    sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}
