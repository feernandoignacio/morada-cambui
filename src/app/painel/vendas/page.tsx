'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatDate, formatMoney, todayISO } from '@/lib/format';
import { saleUrl } from '@/lib/routes';
import { usePanelData } from '@/lib/store';
import { channelLabel } from '@/lib/channels';
import { paymentLabel, saleTotal, type Sale } from '@/lib/types';
import { Loading } from '../_components/Loading';
import { PageHeader } from '../_components/PageHeader';
import styles from './page.module.css';

type Period = 'hoje' | '7dias' | 'mes' | 'tudo';

const PERIODS: { value: Period; label: string }[] = [
  { value: 'hoje', label: 'Hoje' },
  { value: '7dias', label: 'Últimos 7 dias' },
  { value: 'mes', label: 'Este mês' },
  { value: 'tudo', label: 'Tudo' },
];

function daysAgo(days: number) {
  const date = new Date(`${todayISO()}T12:00:00`);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function inPeriod(sale: Sale, period: Period) {
  const today = todayISO();
  if (period === 'hoje') return sale.date === today;
  if (period === '7dias') return sale.date >= daysAgo(6);
  if (period === 'mes') return sale.date.slice(0, 7) === today.slice(0, 7);
  return true;
}

// Resumo das vendas que valem (canceladas ficam de fora)
function summary(sales: Sale[]) {
  const valid = sales.filter((sale) => !sale.canceled);
  const total = valid.reduce((sum, sale) => sum + saleTotal(sale), 0);
  return {
    count: valid.length,
    total,
    average: valid.length ? total / valid.length : 0,
  };
}

export default function SalesPage() {
  const data = usePanelData();
  const router = useRouter();
  const [period, setPeriod] = useState<Period>('mes');
  const [search, setSearch] = useState('');

  if (!data) return <Loading />;

  const today = summary(data.sales.filter((sale) => inPeriod(sale, 'hoje')));
  const month = summary(data.sales.filter((sale) => inPeriod(sale, 'mes')));

  const term = search.trim().toLowerCase();
  const rows = data.sales
    .filter((sale) => inPeriod(sale, period))
    .filter(
      (sale) =>
        !term ||
        String(sale.number) === term.replace(/\D/g, '') ||
        sale.customer.toLowerCase().includes(term) ||
        sale.items.some((item) => item.name.toLowerCase().includes(term)),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number);
  const shown = summary(rows);

  return (
    <>
      <PageHeader title="Vendas" text="O que a loja vendeu e quanto entrou.">
        <Link href="/painel/vendas/nova" className="btn btn-primary">
          Registrar venda
        </Link>
      </PageHeader>

      <dl className={styles.figures}>
        <div>
          <dt>Vendido hoje</dt>
          <dd className="num">{formatMoney(today.total)}</dd>
          <small>
            {today.count} {today.count === 1 ? 'venda' : 'vendas'}
          </small>
        </div>
        <div>
          <dt>Vendido no mês</dt>
          <dd className="num">{formatMoney(month.total)}</dd>
          <small>
            {month.count} {month.count === 1 ? 'venda' : 'vendas'}
          </small>
        </div>
        <div>
          <dt>Valor médio por venda no mês</dt>
          <dd className="num">{formatMoney(month.average)}</dd>
          <small>Total do mês dividido pelo número de vendas</small>
        </div>
      </dl>

      <div className={styles.toolbar}>
        <label className={styles.search}>
          <span className="sr-only">Buscar venda</span>
          <input
            className="input"
            type="search"
            placeholder="Buscar por produto, cliente ou número"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div className={styles.views} role="group" aria-label="Período">
          {PERIODS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className={styles.none}>
          <p>Nenhuma venda nesse período.</p>
          <Link href="/painel/vendas/nova" className="btn btn-secondary">
            Registrar venda
          </Link>
        </div>
      ) : (
        <>
          <p className={styles.shown}>
            {shown.count} {shown.count === 1 ? 'venda' : 'vendas'} somando{' '}
            <strong className="num">{formatMoney(shown.total)}</strong>
          </p>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nº</th>
                <th>Data</th>
                <th>Produtos</th>
                <th>Cliente</th>
                <th>Canal</th>
                <th>Pagamento</th>
                <th className={styles.right}>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((sale) => {
                const pieces = sale.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0,
                );
                return (
                  <tr
                    key={sale.id}
                    className={sale.canceled ? styles.canceled : undefined}
                    onClick={() => router.push(saleUrl(sale.id))}
                  >
                    <td className="num">
                      <Link
                        href={saleUrl(sale.id)}
                        className={styles.number}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {sale.number}
                      </Link>
                    </td>
                    <td className="num">{formatDate(sale.date)}</td>
                    <td className={styles.items}>
                      {sale.items.map((item) => item.name).join(', ')}
                      <small>
                        {pieces} {pieces === 1 ? 'peça' : 'peças'}
                      </small>
                    </td>
                    <td className={styles.items}>
                      {sale.customer || '-'}
                      {sale.partnerId && <small>Parceiro</small>}
                    </td>
                    <td>{channelLabel(sale.channel)}</td>
                    <td>{paymentLabel(sale.payment)}</td>
                    <td className={`${styles.right} num`}>
                      {sale.canceled ? (
                        <span className={styles.canceledTag}>Cancelada</span>
                      ) : (
                        formatMoney(saleTotal(sale))
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
