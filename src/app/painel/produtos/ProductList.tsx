'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { formatMoney } from '@/lib/format';
import { stockOf, stockStatus, usePanelData } from '@/lib/store';
import { CATEGORIES, categoryLabel, type Category } from '@/lib/types';
import { Loading } from '../_components/Loading';
import { PageHeader } from '../_components/PageHeader';
import { Thumb } from '../_components/Thumb';
import styles from './ProductList.module.css';

type View = 'todos' | 'baixo' | 'zerado' | 'inativos';

const STATUS_LABEL = {
  ok: 'Em estoque',
  baixo: 'Acabando',
  zerado: 'Sem estoque',
};

export function ProductList() {
  const data = usePanelData();
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState('');
  const [view, setView] = useState<View>('todos');
  const categoryParam = params.get('categoria');
  const category = CATEGORIES.some((c) => c.value === categoryParam)
    ? (categoryParam as Category)
    : '';

  if (!data) return <Loading />;

  const all = data.products.map((product) => {
    const stock = stockOf(data.movements, product.id);
    return { ...product, stock, status: stockStatus(product, stock) };
  });

  const term = search.trim().toLowerCase();
  const rows = all
    .filter((p) => (view === 'inativos' ? !p.active : p.active))
    .filter((p) => (view === 'baixo' ? p.status === 'baixo' : true))
    .filter((p) => (view === 'zerado' ? p.status === 'zerado' : true))
    .filter((p) => !category || p.category === category)
    .filter(
      (p) =>
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const active = all.filter((p) => p.active);
  const counts: Record<View, number> = {
    todos: active.length,
    baixo: active.filter((p) => p.status === 'baixo').length,
    zerado: active.filter((p) => p.status === 'zerado').length,
    inativos: all.length - active.length,
  };

  const setCategory = (value: string) => {
    router.replace(
      value ? `/painel/produtos?categoria=${value}` : '/painel/produtos',
      {
        scroll: false,
      },
    );
  };

  return (
    <>
      <PageHeader title="Produtos" text={`${active.length} produtos à venda`}>
        <Link href="/painel/produtos/novo" className="btn btn-primary">
          Cadastrar produto
        </Link>
      </PageHeader>

      <div className={styles.toolbar}>
        <label className={styles.search}>
          <span className="sr-only">Buscar produto</span>
          <input
            className="input"
            type="search"
            placeholder="Buscar por nome ou código"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className={styles.category}>
          <span className="sr-only">Categoria</span>
          <select
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Todas as categorias</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.views} role="group" aria-label="Situação">
          {(
            [
              ['todos', 'Todos'],
              ['baixo', 'Acabando'],
              ['zerado', 'Sem estoque'],
              ['inativos', 'Inativos'],
            ] as [View, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {label} <span className="num">{counts[value]}</span>
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className={styles.none}>
          {all.length === 0
            ? 'Nenhum produto cadastrado ainda.'
            : 'Nenhum produto encontrado com esses filtros.'}
        </p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th colSpan={2}>Produto</th>
              <th>Categoria</th>
              <th className={styles.right}>Preço</th>
              <th className={styles.right}>Estoque</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr
                key={p.id}
                onClick={() => router.push(`/painel/produtos/${p.id}`)}
              >
                <td className={styles.thumbCell}>
                  <Thumb src={p.image} name={p.name} />
                </td>
                <td>
                  <Link
                    href={`/painel/produtos/${p.id}`}
                    className={styles.name}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {p.name}
                  </Link>
                  <small className={styles.code}>{p.code}</small>
                </td>
                <td>{categoryLabel(p.category)}</td>
                <td className={`${styles.right} num`}>
                  {formatMoney(p.price)}
                </td>
                <td className={`${styles.right} num`}>{p.stock}</td>
                <td>
                  {p.active ? (
                    <span className={`status status-${p.status}`}>
                      {STATUS_LABEL[p.status]}
                    </span>
                  ) : (
                    <span className={styles.inactive}>Inativo</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
