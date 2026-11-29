import { Suspense } from 'react';
import { EditProduct } from './EditProduct';

// Suspense: a tela lê qual produto abrir no endereço (?id=)
export default function Page() {
  return (
    <Suspense>
      <EditProduct />
    </Suspense>
  );
}
