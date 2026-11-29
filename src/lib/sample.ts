import { channelFee, type Channel } from './channels';
import { createId } from './format';
import { SAMPLE_ITEMS } from './sample-items';
import {
  DEFAULT_PARTNER_TIERS,
  partnerDiscountValue,
  partnerTierFor,
  saleSubtotal,
  type Category,
  type Movement,
  type PanelData,
  type Partner,
  type Payment,
  type Product,
  type Sale,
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

  const partners = createSamplePartners();
  const sales = createSampleSales(products, movements, partners);
  return {
    version: 1,
    sample: true,
    products,
    movements,
    sales,
    partners,
    partnerTiers: DEFAULT_PARTNER_TIERS,
  };
}

// Vendas de exemplo ao longo de novembro, sem deixar nenhum produto abaixo do mínimo
function createSampleSales(
  products: Product[],
  movements: Movement[],
  partners: Partner[],
): Sale[] {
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
  // Compras de parceiros: dia, parceiro, quantas peças de cada produto
  const partnerDays: Record<number, { partner: number; quantities: number[] }> =
    {
      5: { partner: 0, quantities: [4, 4, 3] },
      12: { partner: 1, quantities: [3, 3] },
      19: { partner: 2, quantities: [2, 1] },
      26: { partner: 0, quantities: [3, 3] },
    };
  const sales: Sale[] = [];

  for (let day = 2; day <= 28; day++) {
    if (day % 7 === 0) continue; // loja fechada no domingo de exemplo
    const perDay = 1 + (day % 3 === 0 ? 1 : 0);
    for (let k = 0; k < perDay; k++) {
      const plan = k === 0 ? partnerDays[day] : undefined;
      const items: Sale['items'] = [];
      const count = plan ? plan.quantities.length : (day + k) % 4 === 0 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const start = (day * 7 + k * 13 + i * 5) % products.length;
        // Parceiro leva mais peças: procura um produto que aguente a quantidade
        const product = plan
          ? (products
              .slice(start)
              .concat(products.slice(0, start))
              .find(
                (p) =>
                  (stock.get(p.id) ?? 0) - plan.quantities[i] > p.minStock &&
                  !items.some((item) => item.productId === p.id),
              ) ?? products[start])
          : products[start];
        const left = stock.get(product.id) ?? 0;
        const quantity = plan
          ? plan.quantities[i]
          : (day + i) % 5 === 0
            ? 2
            : 1;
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
      const partner = plan ? partners[plan.partner] : undefined;
      const channel = partner ? 'loja' : channels[(day + k) % channels.length];
      const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
      const partnerPercent = partner
        ? (partnerTierFor(DEFAULT_PARTNER_TIERS, pieces).current?.percent ?? 0)
        : 0;
      const partnerDiscount = partner
        ? partnerDiscountValue(saleSubtotal({ items }), partnerPercent)
        : 0;
      const discount = partner ? partnerDiscount : day % 6 === 0 ? 10 : 0;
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
        customer: partner
          ? partner.name
          : customers[(day + k) % customers.length],
        partnerId: partner?.id,
        partnerPercent: partner ? partnerPercent : undefined,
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

// Parceiros de exemplo, com nomes inventados
function createSamplePartners(): Partner[] {
  const base = {
    document: '',
    note: '',
    active: true,
    createdAt: '2026-11-01',
  };
  return [
    {
      ...base,
      id: createId(),
      name: 'Floricultura Recanto Verde',
      document: '11.222.333/0001-81',
      kind: 'lojista',
      phone: '(19) 90000-1111',
      city: 'Americana',
    },
    {
      ...base,
      id: createId(),
      name: 'Jardins do Paulo',
      kind: 'paisagista',
      phone: '(19) 90000-2222',
      city: 'Santa Bárbara',
    },
    {
      ...base,
      id: createId(),
      name: 'Estúdio Casa Clara',
      kind: 'arquiteto',
      phone: '(19) 90000-3333',
      city: 'Nova Odessa',
    },
  ];
}

export function createEmptyData(): PanelData {
  return {
    version: 1,
    sample: false,
    products: [],
    movements: [],
    sales: [],
    partners: [],
    partnerTiers: DEFAULT_PARTNER_TIERS,
  };
}

// Dados salvos antes das vendas e dos parceiros existirem ganham as listas vazias
// e vendas lançadas antes dos canais contam como venda na loja, sem taxa
export function normalize(data: PanelData): PanelData {
  const sales = Array.isArray(data.sales) ? data.sales : [];
  return {
    ...data,
    // Quem ainda usa os exemplos ganha os parceiros de exemplo também
    partners: Array.isArray(data.partners)
      ? data.partners
      : data.sample
        ? createSamplePartners()
        : [],
    partnerTiers: Array.isArray(data.partnerTiers)
      ? data.partnerTiers
      : DEFAULT_PARTNER_TIERS,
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
