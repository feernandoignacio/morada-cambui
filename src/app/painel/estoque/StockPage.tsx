'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { usePanelData } from '@/lib/store';
import { Loading } from '../_components/Loading';
import { PageHeader } from '../_components/PageHeader';
import { MovementHistory } from './MovementHistory';
import { StockForm } from './StockForm';
import styles from './StockPage.module.css';

export function StockPage() {
  const data = usePanelData();
  const params = useSearchParams();
  const productParam = params.get('produto') ?? '';

  if (!data) return <Loading />;

  const product = data.products.find((item) => item.id === productParam);

  return (
    <>
      <PageHeader
        title="Estoque"
        text="Registre a mercadoria que chegou e corrija a quantidade quando precisar."
      />

      {data.products.length === 0 ? (
        <div className={styles.empty}>
          <p>Cadastre um produto antes de mexer no estoque.</p>
          <Link href="/painel/produtos/novo" className="btn btn-primary">
            Cadastrar produto
          </Link>
        </div>
      ) : (
        <>
          {/* key: ao trocar de produto pelo endereço, o formulário recomeça */}
          <StockForm
            key={productParam}
            data={data}
            initialProductId={product?.id}
          />
          <MovementHistory data={data} productId={product?.id} />
        </>
      )}
    </>
  );
}
