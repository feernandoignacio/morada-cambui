'use client';

import { useState } from 'react';
import { createId, formatDate, parseMoney, todayISO } from '@/lib/format';
import { actions, stockOf } from '@/lib/store';
import { ADJUST_REASONS, type PanelData } from '@/lib/types';
import { Thumb } from '../_components/Thumb';
import styles from './StockForm.module.css';

type Mode = 'entrada' | 'ajuste';

type Errors = Partial<Record<'product' | 'quantity' | 'date' | 'cost', string>>;

// O produto escolhido fica na tela de cima, que também mostra o histórico dele
export function StockForm({
  data,
  productId,
  onProductChange,
}: {
  data: PanelData;
  productId: string;
  onProductChange: (id: string) => void;
}) {
  const [mode, setMode] = useState<Mode>('entrada');
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(todayISO());
  const [cost, setCost] = useState('');
  const [reason, setReason] = useState(ADJUST_REASONS[0]);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState('');

  const products = data.products
    .filter((product) => product.active || product.id === productId)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const product = data.products.find((item) => item.id === productId);
  const current = product ? stockOf(data.movements, product.id) : 0;
  const typed = Number(quantity);
  const validNumber =
    quantity.trim() !== '' && Number.isInteger(typed) && typed >= 0;
  const difference = mode === 'ajuste' && validNumber ? typed - current : 0;

  const changeMode = (next: Mode) => {
    setMode(next);
    setQuantity('');
    setErrors({});
    setDone('');
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    const parsedCost = cost.trim() ? parseMoney(cost) : null;

    if (!product) next.product = 'Escolha o produto.';
    if (mode === 'entrada') {
      if (!validNumber || typed === 0)
        next.quantity = 'Informe quantas peças chegaram.';
      if (cost.trim() && parsedCost === null) next.cost = 'Valor inválido.';
    } else {
      if (!validNumber)
        next.quantity = 'Informe quantas peças tem agora (0 ou mais).';
      else if (product && difference === 0)
        next.quantity = `O estoque já está com ${current}. Nada para ajustar.`;
    }
    if (!date || date > todayISO())
      next.date = 'Use a data de hoje ou de antes.';

    setErrors(next);
    setDone('');
    if (Object.keys(next).length > 0 || !product) return;

    const amount = mode === 'entrada' ? typed : difference;
    actions.addMovement(
      {
        id: createId(),
        productId: product.id,
        kind: mode,
        quantity: amount,
        date,
        note:
          mode === 'ajuste'
            ? [reason, note.trim()].filter(Boolean).join('. ')
            : note.trim(),
      },
      mode === 'entrada' && parsedCost !== null ? parsedCost : undefined,
    );

    const pieces = (n: number) =>
      `${n} ${Math.abs(n) === 1 ? 'peça' : 'peças'}`;
    setDone(
      mode === 'entrada'
        ? `Entrada de ${pieces(amount)} registrada para ${product.name}. Agora são ${pieces(current + amount)}.`
        : `Estoque de ${product.name} ajustado para ${pieces(typed)}.`,
    );
    setQuantity('');
    setCost('');
    setNote('');
  };

  return (
    <form className={styles.panel} onSubmit={submit} noValidate>
      <div
        className={styles.modes}
        role="group"
        aria-label="Tipo de lançamento"
      >
        <button
          type="button"
          aria-pressed={mode === 'entrada'}
          onClick={() => changeMode('entrada')}
        >
          Chegou mercadoria
        </button>
        <button
          type="button"
          aria-pressed={mode === 'ajuste'}
          onClick={() => changeMode('ajuste')}
        >
          Ajustar quantidade
        </button>
      </div>

      <p className={styles.help}>
        {mode === 'entrada'
          ? 'Use quando chegar peça nova na loja. A quantidade é somada ao estoque.'
          : 'Use depois de contar as peças, ou quando alguma quebrar ou sumir. Informe quantas peças tem de verdade agora.'}
      </p>

      <div className={styles.grid}>
        <label className={`field ${styles.productField}`}>
          <span>Produto</span>
          <select
            className="input"
            value={productId}
            onChange={(event) => {
              onProductChange(event.target.value);
              setDone('');
            }}
            aria-invalid={Boolean(errors.product)}
          >
            <option value="">Escolha o produto</option>
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.code})
              </option>
            ))}
          </select>
          {errors.product && <p className="error">{errors.product}</p>}
        </label>

        <div className={styles.current}>
          {product ? (
            <>
              <Thumb src={product.image} name={product.name} size={44} />
              <span>
                <small>Tem agora</small>
                <strong className="num">
                  {current} {current === 1 ? 'peça' : 'peças'}
                </strong>
              </span>
            </>
          ) : (
            <small>Escolha um produto para ver quanto tem.</small>
          )}
        </div>

        <label className="field">
          <span>
            {mode === 'entrada'
              ? 'Quantas peças chegaram'
              : 'Quantas peças tem agora'}
          </span>
          <input
            className="input num"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-invalid={Boolean(errors.quantity)}
            placeholder="0"
          />
          {errors.quantity ? (
            <p className="error">{errors.quantity}</p>
          ) : (
            mode === 'ajuste' &&
            product &&
            validNumber &&
            difference !== 0 && (
              <small>
                {difference > 0 ? 'Vai somar' : 'Vai tirar'}{' '}
                {Math.abs(difference)}{' '}
                {Math.abs(difference) === 1 ? 'peça' : 'peças'}.
              </small>
            )
          )}
        </label>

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

        {mode === 'entrada' ? (
          <label className="field">
            <span>Custo por peça (R$)</span>
            <input
              className="input num"
              inputMode="decimal"
              value={cost}
              onChange={(event) => setCost(event.target.value)}
              aria-invalid={Boolean(errors.cost)}
              placeholder="Opcional"
            />
            {errors.cost ? (
              <p className="error">{errors.cost}</p>
            ) : (
              <small>Se mudou, atualiza o custo do produto.</small>
            )}
          </label>
        ) : (
          <label className="field">
            <span>Motivo</span>
            <select
              className="input"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {ADJUST_REASONS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        )}

        <label className="field">
          <span>Observação</span>
          <input
            className="input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={mode === 'entrada' ? 'Fornecedor ou nota' : 'Opcional'}
          />
        </label>
      </div>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary">
          {mode === 'entrada' ? 'Registrar entrada' : 'Salvar ajuste'}
        </button>
        {done && (
          <p className={styles.done} role="status">
            {done}
          </p>
        )}
      </div>

      {date !== todayISO() && !errors.date && (
        <p className={styles.help}>
          Lançamento com data de {formatDate(date)}.
        </p>
      )}
    </form>
  );
}
