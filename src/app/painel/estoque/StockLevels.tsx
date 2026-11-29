'use client';

import Link from 'next/link';
import { useState } from 'react';
import { stockOf, stockStatus } from '@/lib/store';
import {
  CATEGORIES,
  categoryLabel,
  type Category,
  type PanelData,
} from '@/lib/types';
import { Thumb } from '../_components/Thumb';
import styles from './StockLevels.module.css';

type View = 'todos' | 'baixo' | 'zerado';

const STATUS_LABEL = {
  ok: 'Em estoque',
  baixo: 'Acabando',
  zerado: 'Sem estoque',
};

// Quanto tem de cada produto à venda, com a situação e atalhos para lançar ou ver o histórico
export function StockLevels({
  data,
  initialView = 'todos',
}: {
  data: PanelData;
  initialView?: View;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [view, setView] = useState<View>(initialView);

  const all = data.products
    .filter((product) => product.active)
    .map((product) => {
      const stock = stockOf(data.movements, product.id);
      return { ...product, stock, status: stockStatus(product, stock) };
    });

  const term = search.trim().toLowerCase();
  const rows = all
    .filter((p) => view === 'todos' || p.status === view)
    .filter((p) => !category || p.category === category)
    .filter(
      (p) =>
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term),
    )
    // Zerados e acabando primeiro, depois por nome
    .sort((a, b) => {
      const order = { zerado: 0, baixo: 1, ok: 2 };
      return (
        order[a.status] - order[b.status] ||
        a.name.localeCompare(b.name, 'pt-BR')
      );
    });

  const counts: Record<View, number> = {
    todos: all.length,
    baixo: all.filter((p) => p.status === 'baixo').length,
    zerado: all.filter((p) => p.status === 'zerado').length,
  };

  return (
    <>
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
            onChange={(event) =>
              setCategory(event.target.value as Category | '')
            }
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
            ? 'Nenhum produto à venda.'
            : 'Nenhum produto encontrado com esses filtros.'}
        </p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th colSpan={2}>Produto</th>
              <th>Categoria</th>
              <th className={styles.right}>Estoque</th>
              <th className={styles.right}>Mínimo</th>
              <th>Situação</th>
              <th aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td className={styles.thumbCell}>
                  <Thumb src={p.image} name={p.name} />
                </td>
                <td>
                  <span className={styles.name}>{p.name}</span>
                  <small className={styles.code}>{p.code}</small>
                </td>
                <td>{categoryLabel(p.category)}</td>
                <td className={`${styles.right} ${styles.qty} num`}>
                  {p.stock}
                </td>
                <td className={`${styles.right} num`}>{p.minStock}</td>
                <td>
                  <span className={`status status-${p.status}`}>
                    {STATUS_LABEL[p.status]}
                  </span>
                </td>
                <td className={styles.actions}>
                  <Link
                    href={`/painel/estoque?ver=lancar&produto=${p.id}`}
                    className={styles.action}
                  >
                    Lançar
                  </Link>
                  <Link
                    href={`/painel/estoque?ver=historico&produto=${p.id}`}
                    className={styles.action}
                  >
                    Histórico
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
