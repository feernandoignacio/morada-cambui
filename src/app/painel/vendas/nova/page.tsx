import { Suspense } from 'react';
import { NewSale } from './NewSale';

// Suspense: a página lê o parceiro do endereço (?parceiro=)
export default function NewSalePage() {
  return (
    <Suspense>
      <NewSale />
    </Suspense>
  );
}
