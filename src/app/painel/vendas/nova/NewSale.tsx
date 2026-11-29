'use client';

import { useSearchParams } from 'next/navigation';
import { usePanelData } from '@/lib/store';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import { SaleForm } from '../SaleForm';

export function NewSale() {
  const data = usePanelData();
  // Vindo da página do parceiro, ele já chega escolhido
  const partnerId = useSearchParams().get('parceiro') ?? '';
  return (
    <>
      <PageHeader
        title="Registrar venda"
        text="Escolha os produtos, confira o total e finalize. O estoque baixa sozinho."
      />
      {data ? (
        <SaleForm data={data} initialPartnerId={partnerId} />
      ) : (
        <Loading />
      )}
    </>
  );
}
