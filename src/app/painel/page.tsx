'use client';

import Link from 'next/link';
import { actions, stockOf, stockStatus, usePanelData } from '@/lib/store';
import { formatMoney } from '@/lib/format';
import { CATEGORIES } from '@/lib/types';
import { Loading } from './_components/Loading';
import { PageHeader } from './_components/PageHeader';
import { Thumb } from './_components/Thumb';
import styles from './page.module.css';

export default function OverviewPage() {
  const data = usePanelData();
  if (!data) return <Loading />;

  const products = data.products
    .filter((product) => product.active)
    .map((product) => {
      const stock = stockOf(data.movements, product.id);
      return { ...product, stock, status: stockStatus(product, stock) };
    });

  const pieces = products.reduce((total, p) => total + Math.max(p.stock, 0), 0);
  const saleValue = products.reduce(
    (total, p) => total + Math.max(p.stock, 0) * p.price,
    0,
  );
  const costValue = products.reduce(
    (total, p) => total + Math.max(p.stock, 0) * (p.cost ?? 0),
    0,
  );
  const low = products.filter((p) => p.status === 'baixo');
  const empty = products.filter((p) => p.status === 'zerado');

  const byCategory = CATEGORIES.map((category) => {
    const items = products.filter((p) => p.category === category.value);
    return {
      ...category,
      count: items.length,
      pieces: items.reduce((total, p) => total + Math.max(p.stock, 0), 0),
      value: items.reduce(
        (total, p) => total + Math.max(p.stock, 0) * p.price,
        0,
      ),
    };
  }).filter((row) => row.count > 0);

  return (
    <>
      <PageHeader title="Visão geral" text="Como está o estoque da loja agora.">
        <Link href="/painel/produtos/novo" className="btn btn-primary">
          Cadastrar produto
        </Link>
      </PageHeader>

      {products.length === 0 ? (
        <div className={styles.empty}>
          <p>Nenhum produto cadastrado ainda.</p>
          <div className={styles.emptyActions}>
            <Link href="/painel/produtos/novo" className="btn btn-primary">
              Cadastrar o primeiro produto
            </Link>
            {data.products.length === 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => actions.restoreSample()}
              >
                Colocar os exemplos de novo
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <dl className={styles.figures}>
            <div>
              <dt>Produtos à venda</dt>
              <dd className="num">{products.length}</dd>
            </div>
            <div>
              <dt>Peças em estoque</dt>
              <dd className="num">{pieces}</dd>
            </div>
            <div>
              <dt>Valor em estoque (preço de venda)</dt>
              <dd className="num">{formatMoney(saleValue)}</dd>
            </div>
            <div>
              <dt>Valor pago pelo estoque</dt>
              <dd className="num">{formatMoney(costValue)}</dd>
            </div>
          </dl>

          <div className={styles.columns}>
            <StockList
              title="Acabando"
              hint="No limite do estoque mínimo ou abaixo dele."
              items={low}
              emptyText="Nenhum produto acabando."
              href="/painel/estoque?situacao=baixo"
            />
            <StockList
              title="Sem estoque"
              hint="Produtos à venda com quantidade zerada."
              items={empty}
              emptyText="Nenhum produto zerado."
              href="/painel/estoque?situacao=zerado"
            />
          </div>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Por categoria</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Categoria</th>
                  <th className={styles.right}>Produtos</th>
                  <th className={styles.right}>Peças</th>
                  <th className={styles.right}>Valor (preço de venda)</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((row) => (
                  <tr key={row.value}>
                    <td>
                      <Link href={`/painel/produtos?categoria=${row.value}`}>
                        {row.label}
                      </Link>
                    </td>
                    <td className={`${styles.right} num`}>{row.count}</td>
                    <td className={`${styles.right} num`}>{row.pieces}</td>
                    <td className={`${styles.right} num`}>
                      {formatMoney(row.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
}

type StockItem = {
  id: string;
  name: string;
  code: string;
  image: string | null;
  stock: number;
  minStock: number;
};

function StockList({
  title,
  hint,
  items,
  emptyText,
  href,
}: {
  title: string;
  hint: string;
  items: StockItem[];
  emptyText: string;
  href: string; // abre a lista do estoque já filtrada
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>
          {title} <span className="num">{items.length}</span>
        </h2>
        {items.length > 0 && (
          <Link href={href} className={styles.more}>
            Ver no estoque
          </Link>
        )}
      </div>
      <p className={styles.hint}>{hint}</p>
      {items.length === 0 ? (
        <p className={styles.none}>{emptyText}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/painel/estoque?ver=lancar&produto=${item.id}`}
                className={styles.row}
              >
                <Thumb src={item.image} name={item.name} size={40} />
                <span className={styles.name}>
                  {item.name}
                  <small>{item.code}</small>
                </span>
                <span className={`${styles.qty} num`}>
                  {item.stock} {item.stock === 1 ? 'peça' : 'peças'}
                  <small>mínimo {item.minStock}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
