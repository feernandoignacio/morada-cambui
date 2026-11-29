// Onde a venda aconteceu e quanto cada plataforma desconta.
// Taxas conferidas em novembro de 2026. As plataformas mudam as tabelas com frequência:
// quando mudar, atualize só este arquivo.

export type Channel = 'loja' | 'site' | 'mercadolivre' | 'shopee' | 'tiktok';

// Tipo de anúncio no Mercado Livre
export type MlListing = 'classico' | 'premium';

export const ONLINE_CHANNELS: {
  value: Exclude<Channel, 'loja'>;
  label: string;
}[] = [
  { value: 'site', label: 'Site' },
  { value: 'mercadolivre', label: 'Mercado Livre' },
  { value: 'shopee', label: 'Shopee' },
  { value: 'tiktok', label: 'TikTok Shop' },
];

export function channelLabel(channel: Channel) {
  if (channel === 'loja') return 'Loja';
  return ONLINE_CHANNELS.find((item) => item.value === channel)?.label ?? '';
}

// Mercado Livre: comissão média de Casa, Móveis e Decoração.
// Itens abaixo de R$ 79 ainda pagam um custo por peso e tamanho, que não entra aqui.
const ML_PERCENT: Record<MlListing, number> = { classico: 0.12, premium: 0.17 };

// Shopee (vendedor CNPJ, desde 01/10/2026): porcentagem + valor fixo por peça, pela faixa de preço
function shopeeRule(price: number) {
  if (price < 9) return { percent: 0.2, fixed: price / 2 };
  if (price < 80) return { percent: 0.2, fixed: 4.5 };
  if (price < 100) return { percent: 0.14, fixed: 16 };
  if (price < 200) return { percent: 0.14, fixed: 20 };
  return { percent: 0.14, fixed: 26 };
}

// TikTok Shop (desde 15/07/2026): porcentagem + valor fixo por peça
function tiktokRule(price: number) {
  return price < 50 ? { percent: 0.1, fixed: 4 } : { percent: 0.06, fixed: 6 };
}

type FeeItem = { quantity: number; unitPrice: number };

/*
  Taxa total da venda. A porcentagem vale sobre o valor já com desconto
  (o desconto é dividido entre as peças na mesma proporção); o valor fixo é por peça.
*/
export function channelFee(
  channel: Channel,
  items: FeeItem[],
  discount: number,
  listing: MlListing = 'classico',
) {
  if (channel === 'loja' || channel === 'site') return 0;
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  if (subtotal <= 0) return 0;
  const ratio = Math.max(subtotal - discount, 0) / subtotal;

  // Soma a taxa de cada peça já arredondada, para bater com o que aparece em cada item
  const fee = items.reduce((sum, item) => {
    const rule = unitFeeRule(channel, item.unitPrice * ratio, listing);
    return sum + item.quantity * (rule?.perUnit ?? 0);
  }, 0);
  return Math.round(fee * 100) / 100;
}

// Texto curto da regra de cada canal, para mostrar ao lado da chave
export function feeHint(
  channel: Exclude<Channel, 'loja'>,
  listing: MlListing = 'classico',
) {
  if (channel === 'site') return 'Sem taxa';
  if (channel === 'mercadolivre')
    return listing === 'classico'
      ? '12% por venda (Clássico)'
      : '17% por venda (Premium)';
  if (channel === 'shopee') return '14% a 20% + valor fixo por peça';
  return '6% a 10% + R$ 4 ou R$ 6 por peça';
}

// Regra aplicada a uma peça desse preço: porcentagem, valor fixo e taxa da peça
export function unitFeeRule(
  channel: Channel,
  price: number,
  listing: MlListing = 'classico',
) {
  if (channel === 'loja' || channel === 'site') return null;
  const rule =
    channel === 'mercadolivre'
      ? { percent: ML_PERCENT[listing], fixed: 0 }
      : channel === 'shopee'
        ? shopeeRule(price)
        : tiktokRule(price);
  const perUnit = Math.round((price * rule.percent + rule.fixed) * 100) / 100;
  return { ...rule, perUnit };
}
