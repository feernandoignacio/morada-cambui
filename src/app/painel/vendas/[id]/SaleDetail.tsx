'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { formatDate, formatMoney, formatPercent } from '@/lib/format';
import { actions, usePanelData } from '@/lib/store';
import { channelLabel } from '@/lib/channels';
import {
  partnerDiscountValue,
  paymentLabel,
  saleReceived,
  saleSubtotal,
  saleTotal,
} from '@/lib/types';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import styles from './SaleDetail.module.css';

export function SaleDetail() {
  const data = usePanelData();
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get('nova') === '1';
  const [confirming, setConfirming] = useState(false);

  if (!data) return <Loading />;

  const sale = data.sales.find((item) => item.id === id);
  if (!sale) {
    return (
      <>
        <PageHeader title="Venda não encontrada" />
        <Link href="/painel/vendas" className="btn btn-secondary">
          Voltar para Vendas
        </Link>
      </>
    );
  }

  const subtotal = saleSubtotal(sale);
  const partner = sale.partnerId
    ? data.partners.find((item) => item.id === sale.partnerId)
    : undefined;
  // O desconto salvo junta o de parceiro com o que foi digitado à mão
  const partnerDiscount = sale.partnerPercent
    ? Math.min(
        partnerDiscountValue(subtotal, sale.partnerPercent),
        sale.discount,
      )
    : 0;
  const otherDiscount =
    Math.round((sale.discount - partnerDiscount) * 100) / 100;
  const total = saleTotal(sale);
  // Lucro só aparece se todos os itens têm custo
  const hasCost = sale.items.every((item) => item.unitCost !== null);
  const cost = sale.items.reduce(
    (sum, item) => sum + item.quantity * (item.unitCost ?? 0),
    0,
  );

  return (
    <>
      <PageHeader
        title={`Venda nº ${sale.number}`}
        text={[
          formatDate(sale.date),
          channelLabel(sale.channel) +
            (sale.listing
              ? ` (${sale.listing === 'premium' ? 'Premium' : 'Clássico'})`
              : ''),
          paymentLabel(sale.payment),
          sale.customer,
        ]
          .filter(Boolean)
          .join(', ')}
      >
        <Link href="/painel/vendas/nova" className="btn btn-primary">
          Registrar outra venda
        </Link>
      </PageHeader>

      {isNew && !sale.canceled && (
        <p className={styles.success} role="status">
          Venda registrada. O estoque já foi atualizado.
        </p>
      )}
      {sale.canceled && (
        <p className={styles.canceled} role="status">
          Venda cancelada. As peças voltaram para o estoque e ela não conta nos
          totais.
        </p>
      )}

      <div className={styles.layout}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Produto</th>
              <th className={styles.right}>Quantidade</th>
              <th className={styles.right}>Preço por peça</th>
              <th className={styles.right}>Total</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item) => (
              <tr key={item.productId}>
                <td className={styles.name}>{item.name}</td>
                <td className={`${styles.right} num`}>{item.quantity}</td>
                <td className={`${styles.right} num`}>
                  {formatMoney(item.unitPrice)}
                </td>
                <td className={`${styles.right} num`}>
                  {formatMoney(item.quantity * item.unitPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <aside className={styles.side}>
          <dl className={styles.totals}>
            <div>
              <dt>Subtotal</dt>
              <dd className="num">{formatMoney(subtotal)}</dd>
            </div>
            {partnerDiscount > 0 && sale.partnerPercent && (
              <div>
                <dt>
                  Desconto de parceiro ({formatPercent(sale.partnerPercent)})
                </dt>
                <dd className="num">− {formatMoney(partnerDiscount)}</dd>
              </div>
            )}
            {(otherDiscount > 0 || partnerDiscount === 0) && (
              <div>
                <dt>{partnerDiscount > 0 ? 'Outro desconto' : 'Desconto'}</dt>
                <dd className="num">
                  {otherDiscount ? `− ${formatMoney(otherDiscount)}` : '-'}
                </dd>
              </div>
            )}
            <div className={styles.total}>
              <dt>Total</dt>
              <dd className="num">{formatMoney(total)}</dd>
            </div>
            {sale.fee > 0 && (
              <>
                <div>
                  <dt>Taxa {channelLabel(sale.channel)}</dt>
                  <dd className={`num ${styles.fee}`}>
                    − {formatMoney(sale.fee)}
                  </dd>
                </div>
                <div>
                  <dt>Recebido</dt>
                  <dd className="num">{formatMoney(saleReceived(sale))}</dd>
                </div>
              </>
            )}
            {hasCost && (
              <div>
                <dt>Lucro estimado</dt>
                <dd className="num">
                  {formatMoney(saleReceived(sale) - cost)}
                </dd>
              </div>
            )}
          </dl>

          {partner && (
            <Link
              href={`/painel/parceiros/${partner.id}`}
              className={styles.partnerLink}
            >
              Ver parceiro {partner.name}
            </Link>
          )}

          {sale.note && <p className={styles.note}>{sale.note}</p>}

          {!sale.canceled &&
            (confirming ? (
              <div className={styles.confirm}>
                <p>
                  As peças voltam para o estoque. Não dá para desfazer o
                  cancelamento.
                </p>
                <div>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => {
                      actions.cancelSale(sale.id);
                      setConfirming(false);
                    }}
                  >
                    Sim, cancelar venda
                  </button>
                  <button
                    type="button"
                    className="btn btn-quiet"
                    onClick={() => setConfirming(false)}
                  >
                    Manter venda
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirming(true)}
              >
                Cancelar venda
              </button>
            ))}

          <Link href="/painel/vendas" className="btn btn-quiet">
            Voltar para Vendas
          </Link>
        </aside>
      </div>
    </>
  );
}
