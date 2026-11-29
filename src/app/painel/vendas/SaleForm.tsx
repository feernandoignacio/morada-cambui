'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  createId,
  formatMoney,
  moneyInput,
  parseMoney,
  todayISO,
} from '@/lib/format';
import {
  channelFee,
  channelLabel,
  feeHint,
  ONLINE_CHANNELS,
  type Channel,
  type MlListing,
  unitFeeRule,
} from '@/lib/channels';
import { actions, stockOf } from '@/lib/store';
import {
  PAYMENTS,
  type PanelData,
  type Payment,
  type SaleItem,
} from '@/lib/types';
import { Thumb } from '../_components/Thumb';
import { ChannelIcon } from './ChannelIcon';
import styles from './SaleForm.module.css';

type CartItem = SaleItem & { priceText: string; stock: number };

type Errors = Partial<Record<'cart' | 'discount' | 'payment' | 'date', string>>;

export function SaleForm({ data }: { data: PanelData }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState('');
  const [payment, setPayment] = useState<Payment | ''>('');
  // Sem nenhuma chave ligada, a venda foi na loja
  const [channel, setChannel] = useState<Channel>('loja');
  const [listing, setListing] = useState<MlListing>('classico');
  const [date, setDate] = useState(todayISO());
  const [customer, setCustomer] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  const term = search.trim().toLowerCase();
  const results = data.products
    .filter((p) => p.active)
    .filter(
      (p) =>
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .map((p) => ({ ...p, stock: stockOf(data.movements, p.id) }));

  const priceOf = (item: CartItem) => parseMoney(item.priceText) ?? 0;
  const subtotal = cart.reduce(
    (total, item) => total + item.quantity * priceOf(item),
    0,
  );
  const parsedDiscount = discount.trim() ? parseMoney(discount) : 0;
  const total = Math.max(subtotal - (parsedDiscount ?? 0), 0);
  const feeItems = cart.map((item) => ({
    quantity: item.quantity,
    unitPrice: priceOf(item),
  }));
  // O desconto é dividido entre as peças, como no cálculo da taxa
  const discountRatio =
    subtotal > 0 ? Math.max(subtotal - (parsedDiscount ?? 0), 0) / subtotal : 1;
  const fee = channelFee(channel, feeItems, parsedDiscount ?? 0, listing);
  const received = Math.max(total - fee, 0);

  const add = (productId: string) => {
    const product = results.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;
    setErrors((current) => ({ ...current, cart: undefined }));
    setCart((current) => {
      const found = current.find((item) => item.productId === productId);
      if (found) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(item.quantity + 1, item.stock) }
            : item,
        );
      }
      return [
        ...current,
        {
          productId,
          name: product.name,
          quantity: 1,
          unitPrice: product.price,
          unitCost: product.cost,
          priceText: moneyInput(product.price),
          stock: product.stock,
        },
      ];
    });
  };

  const changeQuantity = (productId: string, quantity: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(Math.max(quantity, 0), item.stock) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const changePrice = (productId: string, text: string) => {
    setCart((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, priceText: text } : item,
      ),
    );
  };

  const submit = () => {
    const next: Errors = {};
    if (cart.length === 0) next.cart = 'Adicione pelo menos um produto.';
    else if (cart.some((item) => parseMoney(item.priceText) === null))
      next.cart = 'Confira os preços: algum ficou inválido.';
    if (parsedDiscount === null) next.discount = 'Valor inválido.';
    else if (parsedDiscount > subtotal)
      next.discount = 'O desconto passa do valor da venda.';
    if (!payment) next.payment = 'Escolha a forma de pagamento.';
    if (!date || date > todayISO())
      next.date = 'Use a data de hoje ou de antes.';
    setErrors(next);
    if (Object.keys(next).length > 0 || !payment) return;

    const sale = actions.addSale({
      id: createId(),
      date,
      createdAt: new Date().toISOString(),
      items: cart.map(({ productId, name, quantity, unitCost, priceText }) => ({
        productId,
        name,
        quantity,
        unitPrice: parseMoney(priceText) ?? 0,
        unitCost,
      })),
      discount: parsedDiscount ?? 0,
      payment,
      channel,
      listing: channel === 'mercadolivre' ? listing : undefined,
      fee,
      customer: customer.trim(),
      note: note.trim(),
      canceled: false,
    });
    router.push(`/painel/vendas/${sale.id}?nova=1`);
  };

  return (
    <div className={styles.layout}>
      {/* Produtos para escolher */}
      <section className={styles.picker}>
        <label>
          <span className="sr-only">Buscar produto</span>
          <input
            className="input"
            type="search"
            placeholder="Buscar produto por nome ou código"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoFocus
          />
        </label>
        <ul className={styles.results}>
          {results.length === 0 && (
            <li className={styles.noResult}>Nenhum produto encontrado.</li>
          )}
          {results.map((p) => {
            const inCart =
              cart.find((item) => item.productId === p.id)?.quantity ?? 0;
            const left = p.stock - inCart;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  className={styles.result}
                  onClick={() => add(p.id)}
                  disabled={left <= 0}
                >
                  <Thumb src={p.image} name={p.name} size={44} />
                  <span className={styles.resultName}>
                    {p.name}
                    <small>
                      {p.code},{' '}
                      {p.stock <= 0
                        ? 'sem estoque'
                        : `${left} ${left === 1 ? 'peça disponível' : 'peças disponíveis'}`}
                    </small>
                  </span>
                  <span className={`${styles.resultPrice} num`}>
                    {formatMoney(p.price)}
                  </span>
                  <span className={styles.add} aria-hidden="true">
                    +
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* A venda */}
      <section className={styles.sale}>
        <h2 className={styles.title}>Nesta venda</h2>

        {cart.length === 0 ? (
          <p className={styles.emptyCart}>
            Clique nos produtos ao lado para adicionar.
          </p>
        ) : (
          <ul className={styles.cart}>
            {cart.map((item) => (
              <li key={item.productId} className={styles.cartItem}>
                <span className={styles.cartName}>
                  {item.name}
                  <small>{item.stock} em estoque</small>
                  <FeeLine
                    channel={channel}
                    listing={listing}
                    price={priceOf(item) * discountRatio}
                  />
                </span>
                <span className={styles.stepper}>
                  <button
                    type="button"
                    onClick={() =>
                      changeQuantity(item.productId, item.quantity - 1)
                    }
                    aria-label={`Tirar uma peça de ${item.name}`}
                  >
                    −
                  </button>
                  <span className="num">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      changeQuantity(item.productId, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.stock}
                    aria-label={`Adicionar uma peça de ${item.name}`}
                  >
                    +
                  </button>
                </span>
                <label className={styles.price}>
                  <span className="sr-only">Preço por peça de {item.name}</span>
                  <span aria-hidden="true">R$</span>
                  <input
                    className="input num"
                    inputMode="decimal"
                    value={item.priceText}
                    onChange={(event) =>
                      changePrice(item.productId, event.target.value)
                    }
                  />
                </label>
                <span className={`${styles.lineTotal} num`}>
                  {formatMoney(item.quantity * priceOf(item))}
                </span>
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => changeQuantity(item.productId, 0)}
                  aria-label={`Tirar ${item.name} da venda`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {errors.cart && <p className="error">{errors.cart}</p>}

        <dl className={styles.totals}>
          <div>
            <dt>Subtotal</dt>
            <dd className="num">{formatMoney(subtotal)}</dd>
          </div>
          <div>
            <dt>
              <label htmlFor="discount">Desconto (R$)</label>
            </dt>
            <dd>
              <input
                id="discount"
                className={`input num ${styles.discount}`}
                inputMode="decimal"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
                placeholder="0,00"
                aria-invalid={Boolean(errors.discount)}
              />
            </dd>
          </div>
          {errors.discount && <p className="error">{errors.discount}</p>}
          <div className={styles.total}>
            <dt>Total</dt>
            <dd className="num">{formatMoney(total)}</dd>
          </div>
          {channel !== 'loja' && channel !== 'site' && (
            <>
              <div>
                <dt>Taxa {channelLabel(channel)}</dt>
                <dd className={`num ${styles.fee}`}>− {formatMoney(fee)}</dd>
              </div>
              <div className={styles.received}>
                <dt>Você recebe</dt>
                <dd className="num">{formatMoney(received)}</dd>
              </div>
            </>
          )}
        </dl>

        <div className="field">
          <span>Onde foi a venda</span>
          <ul className={styles.channels}>
            {ONLINE_CHANNELS.map((item) => {
              const on = channel === item.value;
              return (
                <li key={item.value}>
                  <label
                    className={`${styles.channel} ${on ? styles.channelOn : ''}`}
                  >
                    <ChannelIcon channel={item.value} />
                    <span className={styles.channelName}>
                      {item.label}
                      <small>{feeHint(item.value, listing)}</small>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className={styles.switch}
                      checked={on}
                      onChange={() => setChannel(on ? 'loja' : item.value)}
                    />
                  </label>
                  {on && item.value === 'mercadolivre' && (
                    <div
                      className={styles.listing}
                      role="group"
                      aria-label="Tipo de anúncio"
                    >
                      {(
                        [
                          ['classico', 'Clássico 12%'],
                          ['premium', 'Premium 17%'],
                        ] as [MlListing, string][]
                      ).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={listing === value}
                          onClick={() => setListing(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <small>
            {channel === 'loja'
              ? 'Nenhuma chave ligada: venda feita na loja, sem taxa.'
              : channel === 'mercadolivre'
                ? 'Itens abaixo de R$ 79 ainda pagam um custo por peso e tamanho, que não entra nesta conta.'
                : 'A taxa é uma estimativa pela tabela da plataforma. Confira o valor exato no painel dela.'}
          </small>
        </div>

        <div className="field">
          <span>Forma de pagamento</span>
          <div
            className={styles.payments}
            role="group"
            aria-label="Forma de pagamento"
          >
            {PAYMENTS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={payment === item.value}
                onClick={() => {
                  setPayment(item.value);
                  setErrors((current) => ({ ...current, payment: undefined }));
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
          {errors.payment && <p className="error">{errors.payment}</p>}
        </div>

        <div className={styles.pair}>
          <label className="field">
            <span>Data</span>
            <input
              className="input"
              type="date"
              value={date}
              max={todayISO()}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
            {errors.date && <p className="error">{errors.date}</p>}
          </label>
          <label className="field">
            <span>Cliente</span>
            <input
              className="input"
              value={customer}
              onChange={(event) => setCustomer(event.target.value)}
              placeholder="Opcional"
            />
          </label>
        </div>

        <label className="field">
          <span>Observação</span>
          <input
            className="input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Opcional. Entrega, troca combinada..."
          />
        </label>

        <button
          type="button"
          className={`btn btn-primary ${styles.finish}`}
          onClick={submit}
        >
          Finalizar venda de {formatMoney(total)}
        </button>
      </section>
    </div>
  );
}

// Quanto a plataforma tira de cada peça, com a regra usada na conta
function FeeLine({
  channel,
  listing,
  price,
}: {
  channel: Channel;
  listing: MlListing;
  price: number;
}) {
  const rule = unitFeeRule(channel, price, listing);
  if (!rule || price <= 0) return null;
  const percent = `${String(Math.round(rule.percent * 1000) / 10).replace('.', ',')}%`;
  return (
    <small className={styles.feeLine}>
      Taxa por peça: {formatMoney(rule.perUnit)} ({percent}
      {rule.fixed > 0 ? ` + ${formatMoney(rule.fixed)}` : ''})
    </small>
  );
}
