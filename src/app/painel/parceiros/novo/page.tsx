'use client';

import { usePanelData } from '@/lib/store';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import { PartnerForm } from '../PartnerForm';

export default function NewPartnerPage() {
  const data = usePanelData();
  return (
    <>
      <PageHeader
        title="Cadastrar parceiro"
        text="Depois de cadastrado, é só escolher o parceiro na hora da venda para o desconto entrar."
      />
      {data ? <PartnerForm data={data} /> : <Loading />}
    </>
  );
}
