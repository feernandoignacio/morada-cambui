import { Suspense } from 'react';
import { ProductList } from './ProductList';

// Suspense: a lista lê o filtro de categoria do endereço (?categoria=)
export default function ProductsPage() {
  return (
    <Suspense>
      <ProductList />
    </Suspense>
  );
}
