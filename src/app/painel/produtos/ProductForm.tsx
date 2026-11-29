'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { createId, moneyInput, parseMoney, todayISO } from '@/lib/format';
import { resizeImage } from '@/lib/image';
import { actions, nextCode, stockOf } from '@/lib/store';
import {
  CATEGORIES,
  type Category,
  type PanelData,
  type Product,
} from '@/lib/types';
import { Thumb } from '../_components/Thumb';
import styles from './ProductForm.module.css';

type Props = {
  data: PanelData;
  product?: Product; // sem produto = cadastro novo
};

type Errors = Partial<
  Record<'name' | 'price' | 'cost' | 'stock' | 'minStock' | 'image', string>
>;

export function ProductForm({ data, product }: Props) {
  const router = useRouter();
  const editing = Boolean(product);
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState<Category>(
    product?.category ?? 'vasos',
  );
  const [price, setPrice] = useState(moneyInput(product?.price ?? null));
  const [cost, setCost] = useState(moneyInput(product?.cost ?? null));
  const [initialStock, setInitialStock] = useState('0');
  const [minStock, setMinStock] = useState(String(product?.minStock ?? 3));
  const [description, setDescription] = useState(product?.description ?? '');
  const [image, setImage] = useState<string | null>(product?.image ?? null);
  const [active, setActive] = useState(product?.active ?? true);
  const [errors, setErrors] = useState<Errors>({});
  const [confirmRemove, setConfirmRemove] = useState(false);

  const currentStock = product ? stockOf(data.movements, product.id) : 0;
  const hasHistory = product
    ? data.movements.some((movement) => movement.productId === product.id)
    : false;

  const onPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setImage(await resizeImage(file));
      setErrors((current) => ({ ...current, image: undefined }));
    } catch (error) {
      setErrors((current) => ({ ...current, image: (error as Error).message }));
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    const parsedPrice = parseMoney(price);
    const parsedCost = cost.trim() ? parseMoney(cost) : null;
    const parsedStock = Number(initialStock);
    const parsedMin = Number(minStock);

    if (!name.trim()) next.name = 'Escreva o nome do produto.';
    if (parsedPrice === null || parsedPrice === 0)
      next.price = 'Informe o preço de venda.';
    if (cost.trim() && parsedCost === null) next.cost = 'Valor inválido.';
    if (!editing && (!Number.isInteger(parsedStock) || parsedStock < 0))
      next.stock = 'Use um número inteiro, 0 ou mais.';
    if (!Number.isInteger(parsedMin) || parsedMin < 0)
      next.minStock = 'Use um número inteiro, 0 ou mais.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const saved: Product = {
      id: product?.id ?? createId(),
      code: product?.code ?? nextCode(data.products),
      name: name.trim(),
      category,
      description: description.trim(),
      price: parsedPrice as number,
      cost: parsedCost,
      minStock: parsedMin,
      image,
      active,
      createdAt: product?.createdAt ?? todayISO(),
    };

    if (editing) actions.updateProduct(saved);
    else actions.addProduct(saved, parsedStock, todayISO());
    router.push('/painel/produtos');
  };

  const remove = () => {
    if (!product) return;
    actions.removeProduct(product.id);
    router.push('/painel/produtos');
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.fields}>
        <label className="field">
          <span>Nome</span>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
            placeholder="Ex: Vaso Toscano grande"
            autoFocus={!editing}
          />
          {errors.name && <p className="error">{errors.name}</p>}
        </label>

        <label className="field">
          <span>Categoria</span>
          <select
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value as Category)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.pair}>
          <label className="field">
            <span>Preço de venda (R$)</span>
            <input
              className="input num"
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              aria-invalid={Boolean(errors.price)}
              placeholder="0,00"
            />
            {errors.price && <p className="error">{errors.price}</p>}
          </label>
          <label className="field">
            <span>Custo (R$)</span>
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
              <small>Quanto a loja pagou. Serve para calcular o lucro.</small>
            )}
          </label>
        </div>

        <div className={styles.pair}>
          {editing ? (
            <div className="field">
              <span>Estoque atual</span>
              <p className={`${styles.stock} num`}>
                {currentStock} {currentStock === 1 ? 'peça' : 'peças'}
              </p>
              {product && (
                <Link
                  href={`/painel/estoque?produto=${product.id}`}
                  className={styles.stockLink}
                >
                  Registrar entrada, ajuste ou ver o histórico
                </Link>
              )}
            </div>
          ) : (
            <label className="field">
              <span>Estoque inicial</span>
              <input
                className="input num"
                inputMode="numeric"
                value={initialStock}
                onChange={(event) => setInitialStock(event.target.value)}
                aria-invalid={Boolean(errors.stock)}
              />
              {errors.stock ? (
                <p className="error">{errors.stock}</p>
              ) : (
                <small>Quantas peças tem na loja agora.</small>
              )}
            </label>
          )}
          <label className="field">
            <span>Estoque mínimo</span>
            <input
              className="input num"
              inputMode="numeric"
              value={minStock}
              onChange={(event) => setMinStock(event.target.value)}
              aria-invalid={Boolean(errors.minStock)}
            />
            {errors.minStock ? (
              <p className="error">{errors.minStock}</p>
            ) : (
              <small>
                Com essa quantidade ou menos, o produto aparece como acabando.
              </small>
            )}
          </label>
        </div>

        <label className="field">
          <span>Descrição</span>
          <textarea
            className="input"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Opcional. Material, tamanho, para que planta serve..."
          />
        </label>

        {editing && (
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
            />
            <span>
              Produto à venda
              <small>
                Desmarque para tirar o produto das listas sem perder o
                histórico.
              </small>
            </span>
          </label>
        )}

        <div className={styles.actions}>
          <button type="submit" className="btn btn-primary">
            {editing ? 'Salvar alterações' : 'Cadastrar produto'}
          </button>
          <Link href="/painel/produtos" className="btn btn-quiet">
            Cancelar
          </Link>
        </div>
      </div>

      <aside className={styles.side}>
        <div className={styles.photo}>
          <Thumb src={image} name={name || '?'} size={300} />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={onPhoto}
          tabIndex={-1}
        />
        <div className={styles.photoActions}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileRef.current?.click()}
          >
            {image ? 'Trocar foto' : 'Enviar foto'}
          </button>
          {image && (
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => setImage(null)}
            >
              Tirar foto
            </button>
          )}
        </div>
        {errors.image && <p className="error">{errors.image}</p>}
        <p className={styles.photoHint}>
          De preferência com fundo transparente ou branco.
        </p>

        {product && (product.active || !hasHistory) && (
          <div className={styles.danger}>
            <p className={styles.dangerTitle}>
              {hasHistory ? 'Desativar produto' : 'Excluir produto'}
            </p>
            <p className={styles.dangerText}>
              {hasHistory
                ? 'Esse produto já teve movimento no estoque, então ele fica guardado como inativo para não perder o histórico.'
                : 'O produto será apagado de vez.'}
            </p>
            {confirmRemove ? (
              <div className={styles.photoActions}>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={remove}
                >
                  {hasHistory ? 'Sim, desativar' : 'Sim, excluir'}
                </button>
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => setConfirmRemove(false)}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmRemove(true)}
              >
                {hasHistory ? 'Desativar' : 'Excluir'}
              </button>
            )}
          </div>
        )}
      </aside>
    </form>
  );
}
