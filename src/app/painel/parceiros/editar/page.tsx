import { Suspense } from 'react';
import { EditPartner } from './EditPartner';

// Suspense: a tela lê qual parceiro abrir no endereço (?id=)
export default function Page() {
  return (
    <Suspense>
      <EditPartner />
    </Suspense>
  );
}
