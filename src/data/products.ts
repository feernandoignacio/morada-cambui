// Tipos e rótulos dos produtos. A lista fica em src/data/catalog.ts.

export type ProductType =
  'vasos' | 'bacias' | 'cachepos' | 'fontes' | 'acessorios';

export type Product = {
  slug: string;
  name: string;
  type: ProductType;
  description: string;
  image: string;
  // Silhueta com uma pessoa ou garrafa ao lado, para dar noção do tamanho
  measure: string | null;
  // Tamanho da foto, para o Next reservar o espaço antes de carregar
  size: { width: number; height: number };
};

export const PRODUCT_TYPES: { value: ProductType; label: string }[] = [
  { value: 'vasos', label: 'Vasos' },
  { value: 'bacias', label: 'Bacias e cuias' },
  { value: 'cachepos', label: 'Cachepôs' },
  { value: 'fontes', label: 'Fontes' },
  { value: 'acessorios', label: 'Acessórios' },
];

export function typeLabel(type: ProductType) {
  return PRODUCT_TYPES.find((item) => item.value === type)?.label ?? '';
}
