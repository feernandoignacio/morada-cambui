'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatDate, formatMoney } from '@/lib/format';
import { partnerSummary, usePanelData } from '@/lib/store';
import { partnerKindLabel } from '@/lib/types';
import { Loading } from '../_components/Loading';
import { PageHeader } from '../_components/PageHeader';
import { PartnerTiers } from './PartnerTiers';
import styles from './page.module.css';

type View = 'ativos' | 'inativos';

export default function PartnersPage() {
  const data = usePanelData();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [view, setView] = useState<View>('ativos');

  if (!data) return <Loading />;

  const all = data.partners;
  const active = all.filter((p) => p.active);
  const term = search.trim().toLowerCase();
  const rows = all
    .filter((p) => (view === 'inativos' ? !p.active : p.active))
    .filter(
      (p) =>
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.city.toLowerCase().includes(term) ||
        p.phone.includes(term),
    )
    .map((p) => ({ ...p, summary: partnerSummary(data, p.id) }))
    .sort((a, b) => b.summary.total - a.summary.total);

  const counts: Record<View, number> = {
    ativos: active.length,
    inativos: all.length - active.length,
  };

  return (
    <>
      <PageHeader
        title="Parceiros"
        text="Lojistas, paisagistas e outros profissionais da região que compram com desconto."
      >
        <Link href="/painel/parceiros/novo" className="btn btn-primary">
          Cadastrar parceiro
        </Link>
      </PageHeader>

      <PartnerTiers tiers={data.partnerTiers} />

      <h2 className={styles.subtitle}>Parceiros cadastrados</h2>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <span className="sr-only">Buscar parceiro</span>
          <input
            className="input"
            type="search"
            placeholder="Buscar por nome, cidade ou telefone"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div className={styles.views} role="group" aria-label="Situação">
          {(
            [
              ['ativos', 'Ativos'],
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
            ? 'Nenhum parceiro cadastrado ainda.'
            : 'Nenhum parceiro encontrado.'}
        </p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Parceiro</th>
              <th>Telefone</th>
              <th>Cidade</th>
              <th className={styles.right}>Compras</th>
              <th className={styles.right}>Total comprado</th>
              <th className={styles.right}>Última compra</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr
                key={p.id}
                onClick={() => router.push(`/painel/parceiros/${p.id}`)}
              >
                <td>
                  <Link
                    href={`/painel/parceiros/${p.id}`}
                    className={styles.name}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {p.name}
                  </Link>
                  <small className={styles.kind}>
                    {partnerKindLabel(p.kind)}
                  </small>
                </td>
                <td className="num">{p.phone || '-'}</td>
                <td>{p.city || '-'}</td>
                <td className={`${styles.right} num`}>
                  {p.summary.sales.length}
                </td>
                <td className={`${styles.right} num`}>
                  {p.summary.total ? formatMoney(p.summary.total) : '-'}
                </td>
                <td className={`${styles.right} num`}>
                  {p.summary.last ? formatDate(p.summary.last) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
