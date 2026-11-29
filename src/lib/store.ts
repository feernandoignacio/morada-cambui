'use client';

import { useSyncExternalStore } from 'react';
import {
  createEmptyData,
  createSampleData,
  isPanelData,
  normalize,
} from './sample';
import { desktopApi, type DesktopApi } from './desktop';
import {
  saleTotal,
  type Movement,
  type PanelData,
  type Partner,
  type PartnerTier,
  type Product,
  type Sale,
} from './types';

// No navegador os dados ficam no localStorage. No app de desktop ficam num
// arquivo na pasta do app, sem o limite de espaço do navegador (fotos).
// Depois vão para o banco (Supabase).
const STORAGE_KEY = 'morada-painel';

let data: PanelData | null = null;
let desktopLoading = false;
let desktopWrites: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function fromSaved(saved: unknown): PanelData {
  if (isPanelData(saved)) return normalize(saved);
  // Primeira vez abrindo ou arquivo estragado: começa com os exemplos
  const fresh = createSampleData();
  save(fresh);
  return fresh;
}

function loadBrowser(): PanelData {
  try {
    return fromSaved(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return fromSaved(null);
  }
}

// O arquivo do app é lido uma vez, sem travar a tela (mostra "Carregando")
function loadDesktop(api: DesktopApi) {
  if (desktopLoading) return;
  desktopLoading = true;
  api
    .loadData()
    .catch(() => null)
    .then((saved) => {
      data = fromSaved(saved);
      notify();
    });
}

function save(next: PanelData) {
  const api = desktopApi();
  if (api) {
    // Uma gravação por vez, na ordem em que aconteceram
    desktopWrites = desktopWrites
      .then(() => api.saveData(next))
      .catch(() => {
        alert('Não foi possível salvar os dados no computador.');
      });
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    alert(
      'Não foi possível salvar. O navegador ficou sem espaço, provavelmente por causa das fotos.',
    );
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  if (data) return data;
  const api = desktopApi();
  if (api) {
    loadDesktop(api);
    return null;
  }
  data = loadBrowser();
  return data;
}

// No servidor ainda não existem dados: a tela mostra "Carregando"
function getServerSnapshot() {
  return null;
}

export function usePanelData(): PanelData | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function update(change: (current: PanelData) => PanelData) {
  const current = getSnapshot();
  if (!current) return; // app ainda lendo o arquivo
  data = change(current);
  save(data);
  notify();
}

// Quantidade em estoque = soma de todos os movimentos do produto
export function stockOf(movements: Movement[], productId: string) {
  return movements
    .filter((movement) => movement.productId === productId)
    .reduce((total, movement) => total + movement.quantity, 0);
}

export type StockStatus = 'ok' | 'baixo' | 'zerado';

export function stockStatus(product: Product, stock: number): StockStatus {
  if (stock <= 0) return 'zerado';
  if (stock <= product.minStock) return 'baixo';
  return 'ok';
}

// Próximo código livre, ex: MC-050
export function nextCode(products: Product[]) {
  const numbers = products
    .map((product) => Number(product.code.replace(/\D/g, '')))
    .filter(Number.isFinite);
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `MC-${String(next).padStart(3, '0')}`;
}

export const actions = {
  addProduct(product: Product, initialStock: number, date: string) {
    update((current) => ({
      ...current,
      products: [...current.products, product],
      movements:
        initialStock > 0
          ? [
              ...current.movements,
              {
                id: `${product.id}-inicial`,
                productId: product.id,
                kind: 'entrada',
                quantity: initialStock,
                date,
                note: 'Estoque inicial',
              },
            ]
          : current.movements,
    }));
  },

  updateProduct(product: Product) {
    update((current) => ({
      ...current,
      products: current.products.map((item) =>
        item.id === product.id ? product : item,
      ),
    }));
  },

  // Produto com movimento não é apagado, só desativado, para não perder o histórico
  removeProduct(id: string) {
    update((current) => {
      const hasHistory = current.movements.some((m) => m.productId === id);
      return hasHistory
        ? {
            ...current,
            products: current.products.map((item) =>
              item.id === id ? { ...item, active: false } : item,
            ),
          }
        : {
            ...current,
            products: current.products.filter((item) => item.id !== id),
          };
    });
  },

  // Entrada de mercadoria ou ajuste. Se veio custo novo, atualiza o custo do produto.
  addMovement(movement: Movement, newCost?: number) {
    update((current) => ({
      ...current,
      movements: [...current.movements, movement],
      products:
        newCost === undefined
          ? current.products
          : current.products.map((item) =>
              item.id === movement.productId
                ? { ...item, cost: newCost }
                : item,
            ),
    }));
  },

  removeMovement(id: string) {
    update((current) => ({
      ...current,
      movements: current.movements.filter((movement) => movement.id !== id),
    }));
  },

  // Registra a venda e dá baixa no estoque de cada item
  addSale(sale: Omit<Sale, 'number'>): Sale {
    let saved = { ...sale, number: 1 };
    update((current) => {
      const number =
        current.sales.reduce((max, s) => Math.max(max, s.number), 0) + 1;
      saved = { ...sale, number };
      return {
        ...current,
        sales: [...current.sales, saved],
        movements: [
          ...current.movements,
          ...sale.items.map((item, index) => ({
            id: `${sale.id}-${index}`,
            productId: item.productId,
            kind: 'venda' as const,
            quantity: -item.quantity,
            date: sale.date,
            note: `Venda nº ${number}`,
            saleId: sale.id,
          })),
        ],
      };
    });
    return saved;
  },

  // Cancelar devolve as peças ao estoque; a venda fica na lista marcada como cancelada
  cancelSale(id: string) {
    update((current) => ({
      ...current,
      sales: current.sales.map((sale) =>
        sale.id === id ? { ...sale, canceled: true } : sale,
      ),
      movements: current.movements.filter((movement) => movement.saleId !== id),
    }));
  },

  savePartner(partner: Partner) {
    update((current) => ({
      ...current,
      partners: current.partners.some((p) => p.id === partner.id)
        ? current.partners.map((p) => (p.id === partner.id ? partner : p))
        : [...current.partners, partner],
    }));
  },

  // Parceiro com compra fica guardado como inativo, para não perder o histórico
  removePartner(id: string) {
    update((current) => {
      const hasSales = current.sales.some((sale) => sale.partnerId === id);
      return {
        ...current,
        partners: hasSales
          ? current.partners.map((p) =>
              p.id === id ? { ...p, active: false } : p,
            )
          : current.partners.filter((p) => p.id !== id),
      };
    });
  },

  savePartnerTiers(tiers: PartnerTier[]) {
    update((current) => ({ ...current, partnerTiers: tiers }));
  },

  clearSample() {
    update(() => createEmptyData());
  },

  restoreSample() {
    update(() => createSampleData());
  },
};

// Resumo das compras de um parceiro (vendas canceladas não contam)
export function partnerSummary(data: PanelData, partnerId: string) {
  const sales = data.sales
    .filter((sale) => sale.partnerId === partnerId && !sale.canceled)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  let total = 0;
  let pieces = 0;
  let saved = 0;
  sales.forEach((sale) => {
    total += saleTotal(sale);
    pieces += sale.items.reduce((sum, item) => sum + item.quantity, 0);
    saved += sale.discount;
  });
  return { sales, total, pieces, saved, last: sales[0]?.date ?? null };
}
