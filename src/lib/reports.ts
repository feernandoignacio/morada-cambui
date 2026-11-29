import { channelLabel, type Channel } from './channels';
import { todayISO } from './format';
import { stockOf } from './store';
import {
  CATEGORIES,
  PAYMENTS,
  saleReceived,
  saleSubtotal,
  saleTotal,
  type Category,
  type PanelData,
  type Payment,
  type Sale,
} from './types';

export type Period = 'mes' | 'mes-passado' | '30dias' | 'ano' | 'tudo';

export const PERIODS: { value: Period; label: string }[] = [
  { value: 'mes', label: 'Este mês' },
  { value: 'mes-passado', label: 'Mês passado' },
  { value: '30dias', label: 'Últimos 30 dias' },
  { value: 'ano', label: 'Este ano' },
  { value: 'tudo', label: 'Tudo' },
];

function shiftDays(iso: string, days: number) {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

// Primeiro e último dia do período (AAAA-MM-DD). "Tudo" começa na venda mais antiga.
export function periodRange(period: Period, sales: Sale[]) {
  const today = todayISO();
  const [year, month] = today.split('-').map(Number);
  if (period === 'mes') return { start: `${today.slice(0, 7)}-01`, end: today };
  if (period === 'mes-passado') {
    const first = new Date(year, month - 2, 1);
    const last = new Date(year, month - 1, 0);
    const iso = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { start: iso(first), end: iso(last) };
  }
  if (period === '30dias') return { start: shiftDays(today, -29), end: today };
  if (period === 'ano') return { start: `${year}-01-01`, end: today };
  const oldest = sales.reduce(
    (min, sale) => (sale.date < min ? sale.date : min),
    today,
  );
  return { start: oldest, end: today };
}

type Totals = {
  sales: number;
  pieces: number;
  revenue: number; // valor pago pelos clientes, já com desconto
  fees: number; // taxas das plataformas
  cost: number; // custo das peças vendidas
  profit: number; // recebido menos custo
  missingCost: boolean; // alguma peça vendida sem custo cadastrado
};

function emptyTotals(): Totals {
  return {
    sales: 0,
    pieces: 0,
    revenue: 0,
    fees: 0,
    cost: 0,
    profit: 0,
    missingCost: false,
  };
}

function addSale(totals: Totals, sale: Sale) {
  const cost = sale.items.reduce(
    (sum, item) => sum + item.quantity * (item.unitCost ?? 0),
    0,
  );
  totals.sales += 1;
  totals.pieces += sale.items.reduce((sum, item) => sum + item.quantity, 0);
  totals.revenue += saleTotal(sale);
  totals.fees += sale.fee;
  totals.cost += cost;
  totals.profit += saleReceived(sale) - cost;
  if (sale.items.some((item) => item.unitCost === null))
    totals.missingCost = true;
}

export function buildReport(data: PanelData, period: Period) {
  const { start, end } = periodRange(period, data.sales);
  const sales = data.sales.filter(
    (s) => !s.canceled && s.date >= start && s.date <= end,
  );

  const totals = emptyTotals();
  sales.forEach((sale) => addSale(totals, sale));

  // Vendido por dia (ou por mês, quando o período passa de 92 dias)
  const days = Math.round(
    (new Date(`${end}T12:00:00`).getTime() -
      new Date(`${start}T12:00:00`).getTime()) /
      86400000,
  );
  const byMonth = days > 92;
  const buckets = new Map<string, number>();
  if (byMonth) {
    let cursor = `${start.slice(0, 7)}-01`;
    while (cursor.slice(0, 7) <= end.slice(0, 7)) {
      buckets.set(cursor.slice(0, 7), 0);
      const d = new Date(`${cursor}T12:00:00`);
      d.setMonth(d.getMonth() + 1);
      cursor = d.toISOString().slice(0, 10);
    }
  } else {
    for (let day = start; day <= end; day = shiftDays(day, 1))
      buckets.set(day, 0);
  }
  sales.forEach((sale) => {
    const key = byMonth ? sale.date.slice(0, 7) : sale.date;
    buckets.set(key, (buckets.get(key) ?? 0) + saleTotal(sale));
  });
  const timeline = [...buckets.entries()].map(([key, value]) => ({
    key,
    value,
  }));

  // Mais vendidos por peças
  const products = new Map<
    string,
    {
      productId: string;
      name: string;
      pieces: number;
      revenue: number;
      profit: number;
    }
  >();
  sales.forEach((sale) => {
    const subtotal = saleSubtotal(sale);
    // Desconto e taxa divididos entre os itens na proporção do valor de cada um
    const share =
      subtotal > 0 ? (subtotal - sale.discount - sale.fee) / subtotal : 0;
    const revenueShare =
      subtotal > 0 ? (subtotal - sale.discount) / subtotal : 0;
    sale.items.forEach((item) => {
      const value = item.quantity * item.unitPrice;
      const row = products.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        pieces: 0,
        revenue: 0,
        profit: 0,
      };
      row.pieces += item.quantity;
      row.revenue += value * revenueShare;
      row.profit += value * share - item.quantity * (item.unitCost ?? 0);
      products.set(item.productId, row);
    });
  });
  const topProducts = [...products.values()].sort(
    (a, b) => b.pieces - a.pieces || b.revenue - a.revenue,
  );

  const group = <K extends string>(keyOf: (sale: Sale) => K, keys: K[]) => {
    const map = new Map<K, Totals>(keys.map((key) => [key, emptyTotals()]));
    sales.forEach((sale) =>
      addSale(map.get(keyOf(sale)) ?? emptyTotals(), sale),
    );
    return keys.map((key) => ({ key, ...(map.get(key) as Totals) }));
  };

  const channels: Channel[] = [
    'loja',
    'site',
    'mercadolivre',
    'shopee',
    'tiktok',
  ];
  const byChannel = group((s) => s.channel, channels)
    .filter((row) => row.sales > 0)
    .map((row) => ({ ...row, label: channelLabel(row.key) }));

  const byPayment = group(
    (s) => s.payment,
    PAYMENTS.map((p) => p.value) as Payment[],
  )
    .filter((row) => row.sales > 0)
    .map((row) => ({
      ...row,
      label: PAYMENTS.find((p) => p.value === row.key)?.label ?? '',
    }));

  // Por categoria: valor dos itens vendidos (sem dividir desconto)
  const categoryOf = new Map(data.products.map((p) => [p.id, p.category]));
  const categoryTotals = new Map<
    Category,
    { pieces: number; revenue: number }
  >();
  sales.forEach((sale) =>
    sale.items.forEach((item) => {
      const category = categoryOf.get(item.productId);
      if (!category) return;
      const row = categoryTotals.get(category) ?? { pieces: 0, revenue: 0 };
      row.pieces += item.quantity;
      row.revenue += item.quantity * item.unitPrice;
      categoryTotals.set(category, row);
    }),
  );
  const byCategory = CATEGORIES.filter((c) => categoryTotals.has(c.value)).map(
    (c) => ({
      key: c.value,
      label: c.label,
      ...(categoryTotals.get(c.value) as { pieces: number; revenue: number }),
    }),
  );

  return {
    start,
    end,
    totals,
    timeline,
    byMonth,
    topProducts,
    byChannel,
    byPayment,
    byCategory,
  };
}

// Produtos à venda com peças paradas: sem nenhuma venda nos últimos `days` dias
export function stoppedProducts(data: PanelData, days = 30) {
  const limit = shiftDays(todayISO(), -days);
  const lastSale = new Map<string, string>();
  data.sales
    .filter((sale) => !sale.canceled)
    .forEach((sale) =>
      sale.items.forEach((item) => {
        const current = lastSale.get(item.productId);
        if (!current || sale.date > current)
          lastSale.set(item.productId, sale.date);
      }),
    );

  return data.products
    .filter((p) => p.active)
    .map((p) => ({
      ...p,
      stock: stockOf(data.movements, p.id),
      lastSale: lastSale.get(p.id) ?? null,
    }))
    .filter((p) => p.stock > 0 && (!p.lastSale || p.lastSale < limit))
    .map((p) => ({ ...p, stoppedValue: p.stock * (p.cost ?? p.price) }))
    .sort((a, b) => b.stoppedValue - a.stoppedValue);
}
