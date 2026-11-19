'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition, type ChangeEvent, type FormEvent } from 'react';
import type { Facets, StockFilters as F } from '@/lib/revendamais/query';
import { IconFilter } from './Icons';

interface Props {
  facets: Facets;
  filters: F;
  total: number;
}

/**
 * Filtros reais do estoque. É um formulário GET comum (funciona sem JS e gera
 * URLs indexáveis); com JS, aplica cada mudança na hora sem recarregar.
 */
export function StockFilters({ facets, filters, total }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  function apply(form: HTMLFormElement) {
    const data = new FormData(form);
    const sp = new URLSearchParams();
    const ordem = search.get('ordem');
    for (const [k, v] of data.entries()) if (typeof v === 'string' && v.trim()) sp.set(k, v.trim());
    // Modelo só vale com a marca correspondente
    if (!sp.get('marca')) sp.delete('modelo');
    if (ordem) sp.set('ordem', ordem);
    const qs = sp.toString();
    start(() => router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false }));
  }

  function onChange(e: ChangeEvent<HTMLFormElement>) {
    const target = e.target as unknown as HTMLInputElement;
    if (target.name === 'marca') {
      const modelo = e.currentTarget.elements.namedItem('modelo') as HTMLSelectElement | null;
      if (modelo) modelo.value = '';
    }
    if (target.type === 'search') return; // texto aplica no envio
    apply(e.currentTarget);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    apply(e.currentTarget);
    setOpen(false);
  }

  const sel = (name: keyof F, label: string, options: Array<{ value: string; label: string; count?: number }>, all: string) => (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      <select id={`f-${name}`} name={name} className="select" defaultValue={String(filters[name] ?? '')} key={String(filters[name] ?? '')}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
            {o.count !== undefined ? ` (${o.count})` : ''}
          </option>
        ))}
      </select>
    </div>
  );

  const years = facets.anos.map((y) => ({ value: String(y), label: String(y) }));

  return (
    <>
      <button type="button" className="btn btn-outline filters-toggle" aria-expanded={open} aria-controls="filtros" onClick={() => setOpen((o) => !o)}>
        <IconFilter /> {open ? 'Ocultar filtros' : 'Filtrar estoque'}
      </button>
      <aside id="filtros" className="filters" data-open={open} aria-label="Filtros do estoque" data-pending={pending}>
        <div className="filters-head">
          <h2>Filtros</h2>
          <a href={pathname} className="link-btn">Limpar</a>
        </div>
        <form method="get" action={pathname} onChange={onChange} onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="f-q">Buscar</label>
            <input id="f-q" type="search" name="q" className="input" placeholder="Ex.: Corolla, automático" defaultValue={filters.q ?? ''} key={filters.q ?? ''} />
          </div>
          {facets.tipos.length > 1 ? sel('tipo', 'Tipo', facets.tipos, 'Todos') : null}
          {sel('marca', 'Marca', facets.marcas, 'Todas as marcas')}
          {filters.marca ? sel('modelo', 'Modelo', facets.modelos, 'Todos os modelos') : null}
          {sel('preco', 'Preço', facets.precos, 'Qualquer valor')}
          <div className="row-2">
            {sel('ano_min', 'Ano de', years.slice().reverse(), 'Mín.')}
            {sel('ano_max', 'Ano até', years, 'Máx.')}
          </div>
          {sel(
            'km_max',
            'Quilometragem',
            [30000, 60000, 100000, 150000].map((k) => ({ value: String(k), label: `Até ${k.toLocaleString('pt-BR')} km` })),
            'Qualquer',
          )}
          {facets.cambios.length ? sel('cambio', 'Câmbio', facets.cambios, 'Todos') : null}
          {facets.combustiveis.length ? sel('combustivel', 'Combustível', facets.combustiveis, 'Todos') : null}
          {facets.carrocerias.length ? sel('carroceria', 'Carroceria', facets.carrocerias, 'Todas') : null}
          {facets.cores.length ? sel('cor', 'Cor', facets.cores, 'Todas') : null}
          <button type="submit" className="btn btn-dark btn-block">
            Ver {total} {total === 1 ? 'veículo' : 'veículos'}
          </button>
        </form>
      </aside>
    </>
  );
}

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  return (
    <form className="sort-form" method="get" action={pathname}>
      {[...search.entries()].filter(([k]) => k !== 'ordem' && k !== 'pagina').map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label htmlFor="ordem">Ordenar por</label>
      <select
        id="ordem"
        name="ordem"
        className="select"
        defaultValue={value}
        onChange={(e) => {
          const sp = new URLSearchParams(search.toString());
          sp.delete('pagina');
          if (e.target.value === 'relevancia') sp.delete('ordem');
          else sp.set('ordem', e.target.value);
          const qs = sp.toString();
          router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
        }}
      >
        <option value="relevancia">Destaques</option>
        <option value="menor-preco">Menor preço</option>
        <option value="maior-preco">Maior preço</option>
        <option value="mais-novo">Ano mais novo</option>
        <option value="mais-antigo">Ano mais antigo</option>
        <option value="menor-km">Menor quilometragem</option>
      </select>
      <noscript>
        <button type="submit" className="btn btn-dark">Ordenar</button>
      </noscript>
    </form>
  );
}
