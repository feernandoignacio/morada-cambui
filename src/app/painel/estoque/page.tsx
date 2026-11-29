import { Suspense } from 'react';
import { StockPage } from './StockPage';

// Suspense: a tela lê o produto escolhido no endereço (?produto=)
export default function Page() {
  return (
    <Suspense>
      <StockPage />
    </Suspense>
  );
}
