import { Suspense } from 'react';
import { SaleDetail } from './SaleDetail';

// Suspense: a tela lê o aviso de venda nova no endereço (?nova=1)
export default function Page() {
  return (
    <Suspense>
      <SaleDetail />
    </Suspense>
  );
}
