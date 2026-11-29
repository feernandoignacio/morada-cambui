'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePanelData } from '@/lib/store';
import { partnerKindLabel } from '@/lib/types';
import { Loading } from '../../_components/Loading';
import { PageHeader } from '../../_components/PageHeader';
import { PartnerForm } from '../PartnerForm';

export default function EditPartnerPage() {
  const data = usePanelData();
  const { id } = useParams<{ id: string }>();

  if (!data) return <Loading />;

  const partner = data.partners.find((item) => item.id === id);
  if (!partner) {
    return (
      <>
        <PageHeader
          title="Parceiro não encontrado"
          text="Ele pode ter sido excluído."
        />
        <Link href="/painel/parceiros" className="btn btn-secondary">
          Voltar para Parceiros
        </Link>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={partner.name}
        text={
          partnerKindLabel(partner.kind) + (partner.active ? '' : ' (inativo)')
        }
      />
      {/* key: troca de parceiro recria o formulário com os dados certos */}
      <PartnerForm key={partner.id} data={data} partner={partner} />
    </>
  );
}
