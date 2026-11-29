'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatDate, formatMoney } from '@/lib/format';
import {
  buildReport,
  PERIODS,
  stoppedProducts,
  type Period,
} from '@/lib/reports';
import { usePanelData } from '@/lib/store';
import { Loading } from '../_components/Loading';
import { PageHeader } from '../_components/PageHeader';
import { Thumb } from '../_components/Thumb';
import { SalesChart } from './SalesChart';
import styles from './page.module.css';

function percent(value: number) {
  return `${(Math.round(value * 1000) / 10).toString().replace('.', ',')}%`;
}

export default function ReportsPage() {
  const data = usePanelData();
  const [period, setPeriod] = useState<Period>('mes');

  if (!data) return <Loading />;

  const report = buildReport(data, period);
  const stopped = stoppedProducts(data, 30);
  const { totals } = report;
  const received = totals.revenue - totals.fees;
  const margin = totals.revenue > 0 ? totals.profit / totals.revenue : 0;
  const stoppedValue = stopped.reduce((sum, p) => sum + p.stoppedValue, 0);

  return (
    <>
      <PageHeader
        title="Relatórios"
        text="Como as vendas foram no período escolhido."
      >
        <div className={styles.periods} role="group" aria-label="Período">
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
      </PageHeader>

      <p className={styles.range}>
        De {formatDate(report.start)} a {formatDate(report.end)}: {totals.sales}{' '}
        {totals.sales === 1 ? 'venda' : 'vendas'} e {totals.pieces}{' '}
        {totals.pieces === 1 ? 'peça' : 'peças'}. Vendas canceladas ficam de
        fora.
      </p>

      <dl className={styles.figures}>
        <div>
          <dt>Vendido</dt>
          <dd className="num">{formatMoney(totals.revenue)}</dd>
          <small>O que os clientes pagaram, com desconto</small>
        </div>
        <div>
          <dt>Taxas das plataformas</dt>
          <dd className="num">{formatMoney(totals.fees)}</dd>
          <small>Mercado Livre, Shopee e TikTok Shop</small>
        </div>
        <div>
          <dt>Recebido</dt>
          <dd className="num">{formatMoney(received)}</dd>
          <small>Vendido menos as taxas</small>
        </div>
        <div>
          <dt>Custo das peças vendidas</dt>
          <dd className="num">{formatMoney(totals.cost)}</dd>
          <small>Quanto a loja pagou por elas</small>
        </div>
        <div>
          <dt>Lucro</dt>
          <dd className={`num ${totals.profit < 0 ? styles.negative : ''}`}>
            {formatMoney(totals.profit)}
          </dd>
          <small>Recebido menos o custo</small>
        </div>
        <div>
          <dt>Margem</dt>
          <dd className="num">{percent(margin)}</dd>
          <small>Quanto do vendido virou lucro</small>
        </div>
      </dl>
      {totals.missingCost && (
        <p className={styles.warning}>
          Algumas peças vendidas não têm custo cadastrado. O lucro delas foi
          contado como se o custo fosse zero.
        </p>
      )}

      <section className={styles.section}>
        <h2 className={styles.title}>
          {report.byMonth ? 'Vendido por mês' : 'Vendido por dia'}
        </h2>
        {totals.sales === 0 ? (
          <p className={styles.none}>Nenhuma venda nesse período.</p>
        ) : (
          <SalesChart data={report.timeline} byMonth={report.byMonth} />
        )}
      </section>

      <div className={styles.columns}>
        <section className={styles.section}>
          <h2 className={styles.title}>Mais vendidos</h2>
          {report.topProducts.length === 0 ? (
            <p className={styles.none}>Nenhuma venda nesse período.</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th className={styles.right}>Peças</th>
                  <th className={styles.right}>Vendido</th>
                  <th className={styles.right}>Lucro</th>
                </tr>
              </thead>
              <tbody>
                {report.topProducts.slice(0, 10).map((row) => (
                  <tr key={row.productId}>
                    <td className={styles.name}>{row.name}</td>
                    <td className={`${styles.right} num`}>{row.pieces}</td>
                    <td className={`${styles.right} num`}>
                      {formatMoney(row.revenue)}
                    </td>
                    <td className={`${styles.right} num`}>
                      {formatMoney(row.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.title}>Produtos parados</h2>
          <p className={styles.hint}>
            Com peças na loja e sem venda nos últimos 30 dias.{' '}
            {stopped.length > 0 && (
              <>
                Somam{' '}
                <strong className="num">{formatMoney(stoppedValue)}</strong>{' '}
                pelo custo.
              </>
            )}
          </p>
          {stopped.length === 0 ? (
            <p className={styles.none}>
              Todo produto com estoque vendeu nos últimos 30 dias.
            </p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th colSpan={2}>Produto</th>
                  <th className={styles.right}>Peças</th>
                  <th>Última venda</th>
                  <th className={styles.right}>Valor parado</th>
                </tr>
              </thead>
              <tbody>
                {stopped.slice(0, 10).map((p) => (
                  <tr key={p.id}>
                    <td className={styles.thumb}>
                      <Thumb src={p.image} name={p.name} size={32} />
                    </td>
                    <td>
                      <Link
                        href={`/painel/estoque?ver=historico&produto=${p.id}`}
                        className={styles.link}
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td className={`${styles.right} num`}>{p.stock}</td>
                    <td className="num">
                      {p.lastSale ? formatDate(p.lastSale) : 'Nunca vendeu'}
                    </td>
                    <td className={`${styles.right} num`}>
                      {formatMoney(p.stoppedValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {stopped.length > 10 && (
            <p className={styles.more}>
              E mais {stopped.length - 10} produtos.
            </p>
          )}
        </section>
      </div>

      <div className={styles.thirds}>
        <section className={styles.section}>
          <h2 className={styles.title}>Por canal</h2>
          <SmallTable
            rows={report.byChannel.map((row) => ({
              label: row.label,
              cells: [
                String(row.sales),
                formatMoney(row.revenue),
                formatMoney(row.fees),
              ],
            }))}
            headers={['Vendas', 'Vendido', 'Taxas']}
          />
        </section>
        <section className={styles.section}>
          <h2 className={styles.title}>Por forma de pagamento</h2>
          <SmallTable
            rows={report.byPayment.map((row) => ({
              label: row.label,
              cells: [String(row.sales), formatMoney(row.revenue)],
            }))}
            headers={['Vendas', 'Vendido']}
          />
        </section>
        <section className={styles.section}>
          <h2 className={styles.title}>Por categoria</h2>
          <SmallTable
            rows={report.byCategory.map((row) => ({
              label: row.label,
              cells: [String(row.pieces), formatMoney(row.revenue)],
            }))}
            headers={['Peças', 'Vendido']}
          />
        </section>
      </div>
    </>
  );
}

function SmallTable({
  rows,
  headers,
}: {
  rows: { label: string; cells: string[] }[];
  headers: string[];
}) {
  if (rows.length === 0)
    return <p className={styles.none}>Nenhuma venda nesse período.</p>;
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th />
          {headers.map((header) => (
            <th key={header} className={styles.right}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <td className={styles.name}>{row.label}</td>
            {row.cells.map((cell, index) => (
              <td key={index} className={`${styles.right} num`}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
