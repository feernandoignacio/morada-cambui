'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { usePanelData } from '@/lib/store';
import { Loading } from '../_components/Loading';
import { PageHeader } from '../_components/PageHeader';
import { MovementHistory } from './MovementHistory';
import { StockForm } from './StockForm';
import { StockLevels } from './StockLevels';
import styles from './StockPage.module.css';

type Section = 'quantidades' | 'lancar' | 'historico';

const SECTIONS: { value: Section; label: string }[] = [
  { value: 'quantidades', label: 'Quantidades' },
  { value: 'lancar', label: 'Lançar entrada ou ajuste' },
  { value: 'historico', label: 'Histórico' },
];

export function StockPage() {
  const data = usePanelData();
  const params = useSearchParams();
  const verParam = params.get('ver');
  const section: Section = SECTIONS.some((s) => s.value === verParam)
    ? (verParam as Section)
    : 'quantidades';
  const productParam = params.get('produto') ?? '';
  const situacao = params.get('situacao');

  if (!data) return <Loading />;

  const exists = data.products.some((item) => item.id === productParam);

  return (
    <>
      <PageHeader
        title="Estoque"
        text="Quanto tem de cada produto, o que chegou e o que mudou."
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
          <nav aria-label="Partes do estoque" className={styles.sections}>
            {SECTIONS.map((item) => (
              <Link
                key={item.value}
                href={`/painel/estoque?ver=${item.value}`}
                aria-current={section === item.value ? 'page' : undefined}
                scroll={false}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {section === 'quantidades' && (
            <StockLevels
              key={situacao ?? 'todos'}
              data={data}
              initialView={
                situacao === 'baixo' || situacao === 'zerado'
                  ? situacao
                  : 'todos'
              }
            />
          )}

          {section === 'lancar' && (
            // key: ao chegar com outro produto pelo endereço, recomeça
            <LaunchSection
              key={productParam}
              data={data}
              initialProductId={exists ? productParam : ''}
            />
          )}

          {section === 'historico' && (
            <MovementHistory
              data={data}
              productId={exists ? productParam : undefined}
            />
          )}
        </>
      )}
    </>
  );
}

// Formulário e, embaixo, o histórico do produto escolhido para conferir o lançamento
function LaunchSection({
  data,
  initialProductId,
}: {
  data: NonNullable<ReturnType<typeof usePanelData>>;
  initialProductId: string;
}) {
  const [productId, setProductId] = useState(initialProductId);
  return (
    <>
      <StockForm
        data={data}
        productId={productId}
        onProductChange={setProductId}
      />
      {productId && (
        <MovementHistory
          key={productId}
          data={data}
          productId={productId}
          compact
        />
      )}
    </>
  );
}
