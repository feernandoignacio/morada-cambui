'use client';

import { usePanelData } from '@/lib/store';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import { ProductForm } from '../ProductForm';

export default function NewProductPage() {
  const data = usePanelData();
  return (
    <>
      <PageHeader title="Cadastrar produto" />
      {data ? <ProductForm data={data} /> : <Loading />}
    </>
  );
}
