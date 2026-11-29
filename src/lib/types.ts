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
};

export type PanelData = {
  version: 1;
  sample: boolean; // true enquanto forem os dados de exemplo
  products: Product[];
  movements: Movement[];
};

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
