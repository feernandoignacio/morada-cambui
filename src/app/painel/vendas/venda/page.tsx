import { Suspense } from 'react';
import { SaleDetail } from './SaleDetail';

// Suspense: a tela lê a venda e o aviso de venda nova no endereço (?id=, ?nova=1)
export default function Page() {
  return (
    <Suspense>
      <SaleDetail />
    </Suspense>
  );
}
