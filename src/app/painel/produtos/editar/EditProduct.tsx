'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { usePanelData } from '@/lib/store';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import { ProductForm } from '../ProductForm';

export function EditProduct() {
  const data = usePanelData();
  const id = useSearchParams().get('id') ?? '';

  if (!data) return <Loading />;

  const product = data.products.find((item) => item.id === id);
  if (!product) {
    return (
      <>
        <PageHeader
          title="Produto não encontrado"
          text="Ele pode ter sido excluído."
        />
        <Link href="/painel/produtos" className="btn btn-secondary">
          Voltar para Produtos
        </Link>
      </>
    );
  }

  return (
    <>
      <PageHeader title={product.name} text={`Código ${product.code}`} />
      {/* key: troca de produto recria o formulário com os dados certos */}
      <ProductForm key={product.id} data={data} product={product} />
    </>
  );
}
