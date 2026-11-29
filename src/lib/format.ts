const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatMoney(value: number) {
  return money.format(value);
}

// "1.234,56" ou "1234.56" viram número; vazio vira null
export function parseMoney(text: string): number | null {
  const clean = text.replace(/[R$\s]/g, '').trim();
  if (!clean) return null;
  const normalized = clean.includes(',')
    ? clean.replace(/\./g, '').replace(',', '.')
    : clean;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function moneyInput(value: number | null) {
  return value === null ? '' : value.toFixed(2).replace('.', ',');
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

export function createId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// 0.1 vira "10%", 0.125 vira "12,5%"
export function formatPercent(value: number) {
  return `${String(Math.round(value * 1000) / 10).replace('.', ',')}%`;
}

export function onlyDigits(text: string) {
  return text.replace(/\D/g, '');
}

// CPF (11 números) e CNPJ (14 números) ganham pontos e traço; o resto fica como veio
export function formatDocument(text: string) {
  const d = onlyDigits(text);
  if (d.length === 11)
    return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (d.length === 14)
    return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return text.trim();
}
