'use client';

import { usePanelData } from '@/lib/store';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import { SaleForm } from '../SaleForm';

export default function NewSalePage() {
  const data = usePanelData();
  return (
    <>
      <PageHeader
        title="Registrar venda"
        text="Escolha os produtos, confira o total e finalize. O estoque baixa sozinho."
      />
      {data ? <SaleForm data={data} /> : <Loading />}
    </>
  );
}
