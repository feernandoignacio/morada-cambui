import { createId } from './format';
import { SAMPLE_ITEMS } from './sample-items';
import type { Category, Movement, PanelData, Product } from './types';

// Preço base por categoria, só para os exemplos terem números parecidos com a realidade
const BASE_PRICE: Record<Category, number> = {
  vasos: 119.9,
  cachepos: 69.9,
  bacias: 89.9,
  fontes: 459.9,
  acessorios: 29.9,
  terra: 24.9,
  jardim: 49.9,
};

// Quantidades de exemplo variadas, sempre as mesmas a cada vez que o painel é zerado
const STOCK = [12, 4, 0, 18, 7, 2, 25, 9, 1, 14, 6, 0, 21, 3, 10, 8, 16, 5];

export function createSampleData(): PanelData {
  const products: Product[] = [];
  const movements: Movement[] = [];

  SAMPLE_ITEMS.forEach((item, index) => {
    const category = item.category as Category;
    const price = BASE_PRICE[category] + (index % 5) * 20;
    const product: Product = {
      id: createId(),
      code: `MC-${String(index + 1).padStart(3, '0')}`,
      name: item.name,
      category,
      description: item.description,
      price: Math.round(price * 100) / 100,
      cost: Math.round(price * 0.52 * 100) / 100,
      minStock: category === 'fontes' ? 1 : 3,
      image: item.image,
      active: true,
      createdAt: '2026-11-01',
    };
    products.push(product);

    const quantity = STOCK[index % STOCK.length];
    if (quantity > 0) {
      movements.push({
        id: createId(),
        productId: product.id,
        kind: 'entrada',
        quantity,
        date: '2026-11-01',
        note: 'Estoque inicial',
      });
    }
  });

  return { version: 1, sample: true, products, movements };
}

export function createEmptyData(): PanelData {
  return { version: 1, sample: false, products: [], movements: [] };
}

export function isPanelData(value: unknown): value is PanelData {
  if (!value || typeof value !== 'object') return false;
  const data = value as PanelData;
  return (
    data.version === 1 &&
    Array.isArray(data.products) &&
    Array.isArray(data.movements)
  );
}
