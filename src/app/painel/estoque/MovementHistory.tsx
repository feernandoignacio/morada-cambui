'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatDate } from '@/lib/format';
import { saleUrl } from '@/lib/routes';
import { actions, stockOf } from '@/lib/store';
import { MOVEMENT_LABEL, type MovementKind, type PanelData } from '@/lib/types';
import { Thumb } from '../_components/Thumb';
import styles from './MovementHistory.module.css';

type Filter = 'todos' | MovementKind;

const PAGE = 30;

export function MovementHistory({
  data,
  productId,
  compact = false,
}: {
  data: PanelData;
  productId?: string;
  compact?: boolean; // versão curta, embaixo do formulário de lançamento
}) {
  const [filter, setFilter] = useState<Filter>('todos');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(compact ? 5 : PAGE);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);

  const product = data.products.find((item) => item.id === productId);
  const byId = new Map(data.products.map((item) => [item.id, item]));
  const term = search.trim().toLowerCase();

  // Mais recentes primeiro; no mesmo dia, o último lançado vem antes
  const rows = data.movements
    .map((movement, index) => ({ ...movement, index }))
    .filter((m) => !productId || m.productId === productId)
    .filter((m) => filter === 'todos' || m.kind === filter)
    .filter((m) => {
      if (!term) return true;
      const item = byId.get(m.productId);
      return Boolean(
        item &&
        (item.name.toLowerCase().includes(term) ||
          item.code.toLowerCase().includes(term)),
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.index - a.index);

  const undo = (id: string) => {
    const movement = data.movements.find((m) => m.id === id);
    if (!movement) return;
    const after =
      stockOf(data.movements, movement.productId) - movement.quantity;
    if (after < 0) {
      setBlocked(id);
      setConfirming(null);
      return;
    }
    actions.removeMovement(id);
    setConfirming(null);
  };

  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <h2 className={styles.title}>
          {compact && product
            ? `Últimos movimentos de ${product.name}`
            : product
              ? `Histórico de ${product.name}`
              : 'Histórico do estoque'}
        </h2>
        {product && !compact && (
          <Link href="/painel/estoque?ver=historico" className="btn btn-quiet">
            Ver de todos os produtos
          </Link>
        )}
        {product && compact && (
          <Link
            href={`/painel/estoque?ver=historico&produto=${product.id}`}
            className="btn btn-quiet"
          >
            Ver histórico completo
          </Link>
        )}
      </div>

      {!compact && (
        <div className={styles.toolbar}>
          {!product && (
            <label className={styles.search}>
              <span className="sr-only">Buscar produto</span>
              <input
                className="input"
                type="search"
                placeholder="Buscar por nome ou código"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setLimit(PAGE);
                }}
              />
            </label>
          )}
          <div className={styles.filters} role="group" aria-label="Tipo">
            {(
              [
                ['todos', 'Todos'],
                ['entrada', 'Entradas'],
                ['ajuste', 'Ajustes'],
                ['venda', 'Vendas'],
              ] as [Filter, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => {
                  setFilter(value);
                  setLimit(PAGE);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <p className={styles.none}>Nenhum movimento encontrado.</p>
      ) : (
        <>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Data</th>
                {!product && <th colSpan={2}>Produto</th>}
                <th>Tipo</th>
                <th className={styles.right}>Quantidade</th>
                <th>Observação</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((m) => {
                const item = byId.get(m.productId);
                return (
                  <tr key={m.id}>
                    <td className="num">{formatDate(m.date)}</td>
                    {!product && (
                      <>
                        <td className={styles.thumbCell}>
                          <Thumb
                            src={item?.image ?? null}
                            name={item?.name ?? '?'}
                            size={36}
                          />
                        </td>
                        <td>
                          {item ? (
                            <Link
                              href={`/painel/estoque?ver=historico&produto=${item.id}`}
                              className={styles.name}
                            >
                              {item.name}
                            </Link>
                          ) : (
                            'Produto excluído'
                          )}
                          <small className={styles.code}>{item?.code}</small>
                        </td>
                      </>
                    )}
                    <td>
                      <span className={`${styles.kind} ${styles[m.kind]}`}>
                        {MOVEMENT_LABEL[m.kind]}
                      </span>
                    </td>
                    <td
                      className={`${styles.right} num ${m.quantity > 0 ? styles.plus : styles.minus}`}
                    >
                      {m.quantity > 0
                        ? `+${m.quantity}`
                        : `−${Math.abs(m.quantity)}`}
                    </td>
                    <td className={styles.note}>{m.note}</td>
                    <td className={styles.actions}>
                      {m.kind === 'venda' ? (
                        m.saleId && (
                          <Link
                            href={saleUrl(m.saleId)}
                            className={styles.saleLink}
                          >
                            Ver venda
                          </Link>
                        )
                      ) : blocked === m.id ? (
                        <span className={styles.blocked}>
                          Não dá para desfazer: o estoque ficaria negativo.
                        </span>
                      ) : confirming === m.id ? (
                        <span className={styles.confirm}>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => undo(m.id)}
                          >
                            Desfazer
                          </button>
                          <button
                            type="button"
                            className="btn btn-quiet"
                            onClick={() => setConfirming(null)}
                          >
                            Manter
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-quiet"
                          onClick={() => {
                            setConfirming(m.id);
                            setBlocked(null);
                          }}
                        >
                          Desfazer
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length > limit && !compact && (
            <button
              type="button"
              className={`btn btn-secondary ${styles.more}`}
              onClick={() => setLimit(limit + PAGE)}
            >
              Mostrar mais ({rows.length - limit})
            </button>
          )}
        </>
      )}
    </section>
  );
}
