// Categorias dos produtos da loja
export type Category =
  | 'vasos'
  | 'cachepos'
  | 'bacias'
  | 'fontes'
  | 'acessorios'
  | 'terra'
  | 'jardim';

export type Product = {
  id: string;
  code: string; // código curto para achar o produto na loja, ex: MC-012
  name: string;
  category: Category;
  description: string;
  price: number; // preço de venda
  cost: number | null; // quanto a loja pagou, para calcular o lucro
  minStock: number; // abaixo disso o produto aparece como "acabando"
  image: string | null; // caminho da foto ou foto enviada (data URL)
  active: boolean; // inativo some das listas de venda, mas continua no histórico
  createdAt: string; // AAAA-MM-DD
};

// Tudo que mexe na quantidade em estoque fica registrado como movimento
export type MovementKind = 'entrada' | 'ajuste' | 'venda';

export type Movement = {
  id: string;
  productId: string;
  kind: MovementKind;
  quantity: number; // positivo entra, negativo sai
  date: string; // AAAA-MM-DD
  note: string;
  saleId?: string; // preenchido quando o movimento veio de uma venda
};

import type { Channel, MlListing } from './channels';

export type Payment = 'dinheiro' | 'pix' | 'debito' | 'credito';

export type SaleItem = {
  productId: string;
  name: string; // nome na hora da venda, caso o produto mude depois
  quantity: number;
  unitPrice: number;
  unitCost: number | null; // custo na hora da venda, para calcular o lucro
};

export type Sale = {
  id: string;
  number: number; // número da venda, em sequência
  date: string; // AAAA-MM-DD
  createdAt: string; // data e hora em que foi lançada
  items: SaleItem[];
  discount: number;
  payment: Payment;
  channel: Channel; // onde foi a venda: loja, site ou plataforma
  listing?: MlListing; // tipo de anúncio, só no Mercado Livre
  fee: number; // quanto a plataforma descontou
  customer: string;
  note: string;
  canceled: boolean; // venda cancelada continua na lista, mas não conta nos totais
};

export type PanelData = {
  version: 1;
  sample: boolean; // true enquanto forem os dados de exemplo
  products: Product[];
  movements: Movement[];
  sales: Sale[];
};

export const PAYMENTS: { value: Payment; label: string }[] = [
  { value: 'pix', label: 'Pix' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'debito', label: 'Débito' },
  { value: 'credito', label: 'Crédito' },
];

export function paymentLabel(payment: Payment) {
  return PAYMENTS.find((item) => item.value === payment)?.label ?? '';
}

export function saleSubtotal(sale: Pick<Sale, 'items'>) {
  return sale.items.reduce(
    (total, item) => total + item.quantity * item.unitPrice,
    0,
  );
}

export function saleTotal(sale: Pick<Sale, 'items' | 'discount'>) {
  return Math.max(saleSubtotal(sale) - sale.discount, 0);
}

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'vasos', label: 'Vasos' },
  { value: 'cachepos', label: 'Cachepôs' },
  { value: 'bacias', label: 'Bacias e cuias' },
  { value: 'fontes', label: 'Fontes' },
  { value: 'acessorios', label: 'Acessórios' },
  { value: 'terra', label: 'Terra e adubos' },
  { value: 'jardim', label: 'Jardim' },
];

export function categoryLabel(category: Category) {
  return CATEGORIES.find((item) => item.value === category)?.label ?? '';
}

export const MOVEMENT_LABEL: Record<MovementKind, string> = {
  entrada: 'Entrada',
  ajuste: 'Ajuste',
  venda: 'Venda',
};

// Motivos de ajuste, para o histórico explicar por que a quantidade mudou
export const ADJUST_REASONS = [
  'Contagem do estoque',
  'Peça quebrada',
  'Perda ou sumiço',
  'Uso na loja ou brinde',
  'Outro',
];

// O que sobra para a loja depois da taxa da plataforma
export function saleReceived(sale: Pick<Sale, 'items' | 'discount' | 'fee'>) {
  return Math.max(saleTotal(sale) - sale.fee, 0);
}
