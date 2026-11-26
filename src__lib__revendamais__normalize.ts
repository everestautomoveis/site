import type { CategoryKey, RawFeed, RawVehicle, Vehicle, VehicleCardData } from './types.ts';
import {
  compareKey,
  formatBody,
  formatColor,
  formatFuel,
  formatGear,
  formatMake,
  formatModel,
  formatSentence,
  slugify,
} from './text.ts';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');

function num(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v !== 'string' || !v.trim()) return null;
  // "101900.00" ou "101.900,00"
  const s = v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v;
  const n = Number(s.replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function int(v: unknown): number | null {
  const n = num(v);
  return n === null ? null : Math.round(n);
}

/**
 * Placa e chassi nunca aparecem no site. Removemos os valores do próprio
 * veículo e qualquer trecho rotulado como placa/chassi nos textos livres.
 */
const LABELED_RE = /\b(placa|chassi|renavam)\s*[:\-]?\s*[A-Z0-9-]{6,17}\b/gi;

function escapeLoose(value: string) {
  return value
    .replace(/[^a-z0-9]/gi, '')
    .split('')
    .join('[-\\s]?');
}

function redact(text: string, raw: RawVehicle) {
  let out = text.replace(LABELED_RE, '');
  for (const secret of [str(raw.plate), str(raw.chassi)]) {
    if (secret.replace(/[^a-z0-9]/gi, '').length >= 6) {
      out = out.replace(new RegExp(escapeLoose(secret), 'gi'), '');
    }
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

/** Prefixos de marca que o Revenda Mais às vezes repete no modelo (ex.: "CHEV CRUZE"). */
const MAKE_PREFIXES = new Set(['chev', 'chevrolet', 'gm', 'vw', 'volks', 'mb', 'm benz', 'mercedes', 'i', 'imp']);

const compact = (s: string) => compareKey(s).replace(/ /g, '');

/** Remove do início do modelo completo a marca e o modelo base, preservando o resto. */
export function versionFrom(modelRaw: string, baseRaw: string, makeRaw: string) {
  let rest = modelRaw.trim();
  // Prefixo de importado "I/" e abreviações de marca
  rest = rest.replace(/^I\//i, '').trim();
  const firstToken = rest.split(/\s+/)[0] ?? '';
  if (MAKE_PREFIXES.has(compareKey(firstToken)) || compact(firstToken) === compact(makeRaw)) {
    rest = rest.slice(firstToken.length).trim();
  }
  const target = compact(baseRaw);
  if (!target) return rest;
  // Avança no texto contando apenas letras/números até cobrir o modelo base
  let count = 0;
  let i = 0;
  const flat = compareKey(rest);
  if (!flat.replace(/ /g, '').startsWith(target)) return rest;
  for (; i < rest.length && count < target.length; i++) {
    if (/[\p{L}\p{N}]/u.test(rest[i])) count++;
  }
  // Só corta em fronteira de palavra
  if (i < rest.length && /[\p{L}\p{N}]/u.test(rest[i])) return rest;
  return rest.slice(i).replace(/^[\s\-.]+/, '').trim();
}

function categoryOf(raw: string): { key: CategoryKey; label: string } {
  const k = compareKey(raw);
  if (k.startsWith('moto')) return { key: 'moto', label: 'Moto' };
  if (k.startsWith('automovel') || k === 'carro') return { key: 'carro', label: 'Carro' };
  return { key: 'outro', label: raw ? formatSentence(raw.toLowerCase()) : 'Outro' };
}

export interface RejectedVehicle {
  id: string;
  reason: string;
}

/**
 * Valida e normaliza um veículo. Retorna null quando faltam dados essenciais
 * (identificador, marca, modelo ou preço). O Revenda Mais já só publica
 * veículos completos, então isso só protege contra respostas corrompidas.
 */
export function normalizeVehicle(raw: RawVehicle): Vehicle | RejectedVehicle {
  const id = str(raw.vehicle_id);
  const makeRaw = str(raw.make);
  const modelRaw = str(raw.model) || str(raw.mvs);
  const baseRaw = str(raw.base_model) || modelRaw.split(' ')[0] || '';
  const price = num(raw.price);

  if (!id || !/^[\w-]+$/.test(id)) return { id: id || '?', reason: 'sem identificador' };
  if (!makeRaw) return { id, reason: 'sem marca' };
  if (!modelRaw) return { id, reason: 'sem modelo' };
  if (price === null || price <= 0) return { id, reason: 'sem preço' };

  const make = formatMake(makeRaw);
  const model = formatModel(baseRaw);

  const version = formatModel(versionFrom(modelRaw, baseRaw, makeRaw));

  const promo = num(raw.promotion_price);
  const finalPrice = promo !== null && promo > 0 && promo < price ? promo : price;
  const previousPrice = finalPrice < price ? price : null;

  const year = int(raw.year);
  const fabricYear = int(raw.fabric_year);
  const yearLabel =
    year && fabricYear && fabricYear !== year ? `${fabricYear}/${year}` : year ? String(year) : '';

  // Quilometragem "1" é usada no Revenda Mais como valor não informado
  const km = int(raw.mileage);
  const mileage = km !== null && km > 1 ? km : null;

  const cat = categoryOf(str(raw.category));
  const nouns = [makeRaw, baseRaw];

  const options = dedupe(
    str(raw.accessories)
      .split(',')
      .map((s) => formatSentence(redact(s, raw), nouns))
      .filter(Boolean),
  );
  const optionKeys = new Set(options.map(compareKey));
  const notes = dedupe(
    str(raw.description)
      .split(/\r?\n/)
      .map((l) => redact(l, raw))
      .filter(Boolean)
      .map((l) => formatSentence(l, nouns))
      .filter((l) => !optionKeys.has(compareKey(l))),
  );

  // images_large = versão 1440 px; images = mesma foto em 640 px, na mesma ordem
  const valid = (u: unknown): u is string => typeof u === 'string' && /^https:\/\//.test(u.trim());
  const large = Array.isArray(raw.images_large) ? raw.images_large : [];
  const normal = Array.isArray(raw.images) ? raw.images : [];
  const paired = large.length && large.length === normal.length;
  const pairs = (large.length ? large : normal)
    .map((u, i) => ({ big: u, small: paired ? normal[i] : u }))
    .filter((p) => valid(p.big))
    .map((p) => ({ big: p.big.trim(), small: valid(p.small) ? p.small.trim() : p.big.trim() }));
  const images = pairs.map((p) => p.big);
  const thumbs = pairs.map((p) => p.small);

  const doors = int(raw.doors);
  const name = `${make} ${model}`.trim();

  return {
    id,
    slug: `${slugify(`${make} ${model} ${version}`)}-${id}`.replace(/^-/, ''),
    make,
    makeSlug: slugify(make),
    model,
    modelSlug: slugify(model),
    version,
    name,
    fullName: `${name} ${version}`.trim(),
    year,
    fabricYear,
    yearLabel,
    price: finalPrice,
    previousPrice,
    mileage,
    fuel: str(raw.fuel) ? formatFuel(str(raw.fuel)) : '',
    transmission: str(raw.gear) ? formatGear(str(raw.gear)) : '',
    color: formatColor(str(raw.color)),
    doors: doors && doors > 0 ? doors : null,
    bodyType: formatBody(str(raw.body_type)),
    category: cat.key,
    categoryLabel: cat.label,
    engine: str(raw.motorization),
    options,
    notes,
    images,
    thumbs,
    featured: Number(raw.destaque) === 1,
    inspection: str(raw.pericia) ? formatSentence(str(raw.pericia)) : '',
    updatedAt: str(raw.last_update) || null,
    raw,
  };
}

function dedupe(list: string[]) {
  const seen = new Set<string>();
  return list.filter((s) => {
    const k = compareKey(s);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function isVehicle(v: Vehicle | RejectedVehicle): v is Vehicle {
  return 'slug' in v;
}

export interface ParsedFeed {
  vehicles: Vehicle[];
  rejected: RejectedVehicle[];
  feedDate: string | null;
}

/** Valida a estrutura do arquivo. Lança erro se não for um feed reconhecível. */
export function parseFeed(data: unknown): ParsedFeed {
  if (!data || typeof data !== 'object') throw new Error('Resposta do feed não é um objeto JSON');
  const feed = data as RawFeed;
  if (!Array.isArray(feed.vehicles)) throw new Error('Feed sem a lista "vehicles"');

  const vehicles: Vehicle[] = [];
  const rejected: RejectedVehicle[] = [];
  const ids = new Set<string>();
  for (const raw of feed.vehicles) {
    if (!raw || typeof raw !== 'object') continue;
    const v = normalizeVehicle(raw as RawVehicle);
    if (!isVehicle(v)) {
      rejected.push(v);
      continue;
    }
    if (ids.has(v.id)) {
      rejected.push({ id: v.id, reason: 'identificador duplicado' });
      continue;
    }
    ids.add(v.id);
    vehicles.push(v);
  }
  return { vehicles, rejected, feedDate: typeof feed.file_date === 'string' ? feed.file_date : null };
}

export function toCard(v: Vehicle, isNew = false): VehicleCardData {
  return {
    id: v.id,
    slug: v.slug,
    make: v.make,
    model: v.model,
    version: v.version,
    name: v.name,
    yearLabel: v.yearLabel,
    price: v.price,
    previousPrice: v.previousPrice,
    mileage: v.mileage,
    transmission: v.transmission,
    fuel: v.fuel,
    image: v.thumbs[0] ?? v.images[0] ?? null,
    imageCount: v.images.length,
    badge: isNew ? 'Novidade' : v.featured ? 'Destaque' : null,
  };
}

/** Extrai o identificador do final da URL amigável. */
export function idFromSlug(slug: string) {
  const m = slug.match(/-(\d+)$/) ?? slug.match(/^(\d+)$/);
  return m ? m[1] : null;
}
