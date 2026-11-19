'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import type { FacetOption } from '@/lib/revendamais/query';
import { IconSearch } from './Icons';

export interface HeroSearchData {
  makes: FacetOption[];
  models: Record<string, FacetOption[]>;
  prices: Array<{ make: string; model: string; price: number }>;
  buckets: FacetOption[];
}

function inBucket(price: number, value: string) {
  const [a, b] = value.split('-');
  const min = a ? Number(a) : 0;
  const max = b ? Number(b) : Infinity;
  return price > min && price <= max;
}

/** Busca com dados reais do estoque. Funciona sem JavaScript (GET para /estoque). */
export function HeroSearch({ data }: { data: HeroSearchData }) {
  const router = useRouter();
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [price, setPrice] = useState('');

  const models = make ? data.models[make] ?? [] : [];

  // Só oferece faixas de preço que existem para a marca/modelo escolhidos
  const buckets = useMemo(() => {
    const scope = data.prices.filter((p) => (!make || p.make === make) && (!model || p.model === model));
    return data.buckets
      .map((b) => ({ ...b, count: scope.filter((p) => inBucket(p.price, b.value)).length }))
      .filter((b) => b.count > 0);
  }, [data, make, model]);

  const total = useMemo(
    () =>
      data.prices.filter(
        (p) => (!make || p.make === make) && (!model || p.model === model) && (!price || inBucket(p.price, price)),
      ).length,
    [data, make, model, price],
  );

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (make) sp.set('marca', make);
    if (model) sp.set('modelo', model);
    if (price) sp.set('preco', price);
    const qs = sp.toString();
    router.push(`/estoque${qs ? `?${qs}` : ''}`);
  }

  return (
    <form className="hero-search" action="/estoque" method="get" onSubmit={submit} role="search" aria-label="Buscar veículos no estoque">
      <div className="field">
        <label htmlFor="hs-marca">Marca</label>
        <select
          id="hs-marca"
          name="marca"
          className="select"
          value={make}
          onChange={(e) => {
            setMake(e.target.value);
            setModel('');
            setPrice('');
          }}
        >
          <option value="">Todas as marcas</option>
          {data.makes.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label} ({m.count})
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="hs-modelo">Modelo</label>
        <select
          id="hs-modelo"
          name="modelo"
          className="select"
          value={model}
          disabled={!make}
          onChange={(e) => {
            setModel(e.target.value);
            setPrice('');
          }}
        >
          <option value="">{make ? 'Todos os modelos' : 'Escolha a marca'}</option>
          {models.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label} ({m.count})
            </option>
          ))}
        </select>
      </div>
      <div className="field field-price">
        <label htmlFor="hs-preco">Faixa de preço</label>
        <select id="hs-preco" name="preco" className="select" value={price} onChange={(e) => setPrice(e.target.value)}>
          <option value="">Qualquer valor</option>
          {buckets.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label} ({b.count})
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-primary btn-lg btn-block">
        <IconSearch /> Buscar veículos
      </button>
      <p className="hero-search-note" aria-live="polite">
        {total === 1 ? '1 veículo disponível' : `${total} veículos disponíveis`} com esses critérios
      </p>
    </form>
  );
}
