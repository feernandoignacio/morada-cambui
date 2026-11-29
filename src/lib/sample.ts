import { channelFee, type Channel } from './channels';
import { createId } from './format';
import { SAMPLE_ITEMS } from './sample-items';
import type {
  Category,
  Movement,
  PanelData,
  Payment,
  Product,
  Sale,
} from './types';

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

  const sales = createSampleSales(products, movements);
  return { version: 1, sample: true, products, movements, sales };
}

// Vendas de exemplo ao longo de novembro, sem deixar nenhum produto abaixo do mínimo
function createSampleSales(products: Product[], movements: Movement[]): Sale[] {
  const stock = new Map(products.map((p) => [p.id, 0]));
  movements.forEach((m) =>
    stock.set(m.productId, (stock.get(m.productId) ?? 0) + m.quantity),
  );
  const payments: Payment[] = ['pix', 'dinheiro', 'credito', 'pix', 'debito'];
  const customers = ['', 'Marina', '', '', 'Seu Antônio', '', 'Cláudia', ''];
  const channels: Channel[] = [
    'loja',
    'loja',
    'shopee',
    'loja',
    'mercadolivre',
    'site',
    'loja',
    'tiktok',
  ];
  const sales: Sale[] = [];

  for (let day = 2; day <= 28; day++) {
    if (day % 7 === 0) continue; // loja fechada no domingo de exemplo
    const perDay = 1 + (day % 3 === 0 ? 1 : 0);
    for (let k = 0; k < perDay; k++) {
      const items: Sale['items'] = [];
      const count = (day + k) % 4 === 0 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const product = products[(day * 7 + k * 13 + i * 5) % products.length];
        const left = stock.get(product.id) ?? 0;
        const quantity = (day + i) % 5 === 0 ? 2 : 1;
        if (left - quantity <= product.minStock) continue;
        if (items.some((item) => item.productId === product.id)) continue;
        stock.set(product.id, left - quantity);
        items.push({
          productId: product.id,
          name: product.name,
          quantity,
          unitPrice: product.price,
          unitCost: product.cost,
        });
      }
      if (items.length === 0) continue;

      const date = `2026-11-${String(day).padStart(2, '0')}`;
      const channel = channels[(day + k) % channels.length];
      const discount = day % 6 === 0 ? 10 : 0;
      const sale: Sale = {
        id: createId(),
        number: sales.length + 1,
        date,
        createdAt: `${date}T${String(10 + k * 4).padStart(2, '0')}:30:00`,
        items,
        discount,
        payment: payments[(day + k) % payments.length],
        channel,
        listing: channel === 'mercadolivre' ? 'classico' : undefined,
        fee: channelFee(channel, items, discount),
        customer: customers[(day + k) % customers.length],
        note: '',
        canceled: false,
      };
      sales.push(sale);
      items.forEach((item) =>
        movements.push({
          id: createId(),
          productId: item.productId,
          kind: 'venda',
          quantity: -item.quantity,
          date,
          note: `Venda nº ${sale.number}`,
          saleId: sale.id,
        }),
      );
    }
  }
  return sales;
}

export function createEmptyData(): PanelData {
  return { version: 1, sample: false, products: [], movements: [], sales: [] };
}

// Dados salvos antes das vendas existirem ganham a lista vazia
// e vendas lançadas antes dos canais contam como venda na loja, sem taxa
export function normalize(data: PanelData): PanelData {
  const sales = Array.isArray(data.sales) ? data.sales : [];
  return {
    ...data,
    sales: sales.map((sale) => ({
      ...sale,
      channel: sale.channel ?? 'loja',
      fee: sale.fee ?? 0,
    })),
  };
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
