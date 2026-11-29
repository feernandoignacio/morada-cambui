'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  createId,
  formatDate,
  formatDocument,
  formatMoney,
  todayISO,
} from '@/lib/format';
import { saleUrl } from '@/lib/routes';
import { actions, partnerSummary } from '@/lib/store';
import {
  PARTNER_KINDS,
  saleTotal,
  type PanelData,
  type Partner,
  type PartnerKind,
} from '@/lib/types';
import styles from './PartnerForm.module.css';

type Props = {
  data: PanelData;
  partner?: Partner; // sem parceiro = cadastro novo
};

export function PartnerForm({ data, partner }: Props) {
  const router = useRouter();
  const editing = Boolean(partner);

  const [name, setName] = useState(partner?.name ?? '');
  const [kind, setKind] = useState<PartnerKind>(partner?.kind ?? 'lojista');
  const [phone, setPhone] = useState(partner?.phone ?? '');
  const [city, setCity] = useState(partner?.city ?? '');
  const [document, setDocument] = useState(partner?.document ?? '');
  const [note, setNote] = useState(partner?.note ?? '');
  const [active, setActive] = useState(partner?.active ?? true);
  const [error, setError] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  const summary = partner ? partnerSummary(data, partner.id) : null;
  const hasSales = summary ? summary.sales.length > 0 : false;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setError('Escreva o nome do parceiro.');

    actions.savePartner({
      id: partner?.id ?? createId(),
      name: name.trim(),
      kind,
      phone: phone.trim(),
      city: city.trim(),
      document: formatDocument(document),
      note: note.trim(),
      active,
      createdAt: partner?.createdAt ?? todayISO(),
    });
    router.push('/painel/parceiros');
  };

  const remove = () => {
    if (!partner) return;
    actions.removePartner(partner.id);
    router.push('/painel/parceiros');
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.fields}>
        <label className="field">
          <span>Nome</span>
          <input
            className="input"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
            placeholder="Nome da loja, da empresa ou da pessoa"
            autoFocus={!editing}
          />
          {error && <p className="error">{error}</p>}
        </label>

        <label className="field">
          <span>Tipo</span>
          <select
            className="input"
            value={kind}
            onChange={(event) => setKind(event.target.value as PartnerKind)}
          >
            {PARTNER_KINDS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.pair}>
          <label className="field">
            <span>Telefone ou WhatsApp</span>
            <input
              className="input"
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="(19) 90000-0000"
            />
          </label>
          <label className="field">
            <span>Cidade ou bairro</span>
            <input
              className="input"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>CPF ou CNPJ</span>
          <input
            className="input"
            inputMode="numeric"
            value={document}
            onChange={(event) => setDocument(event.target.value)}
            onBlur={() => setDocument(formatDocument(document))}
            placeholder="Opcional"
          />
        </label>

        <label className="field">
          <span>Observação</span>
          <textarea
            className="input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Opcional. Quem é o contato, como paga, o que costuma levar..."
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
              Parceiro ativo
              <small>
                Desmarque para tirar da lista de vendas sem perder as compras
                dele.
              </small>
            </span>
          </label>
        )}

        <div className={styles.actions}>
          <button type="submit" className="btn btn-primary">
            {editing ? 'Salvar alterações' : 'Cadastrar parceiro'}
          </button>
          <Link href="/painel/parceiros" className="btn btn-quiet">
            Cancelar
          </Link>
        </div>
      </div>

      {partner && summary && (
        <aside className={styles.side}>
          <h2 className={styles.sideTitle}>Compras</h2>
          <dl className={styles.totals}>
            <div>
              <dt>Total comprado</dt>
              <dd className="num">{formatMoney(summary.total)}</dd>
            </div>
            <div>
              <dt>Peças</dt>
              <dd className="num">{summary.pieces}</dd>
            </div>
            <div>
              <dt>Desconto dado</dt>
              <dd className="num">{formatMoney(summary.saved)}</dd>
            </div>
          </dl>

          {partner.active && (
            <Link
              href={`/painel/vendas/nova?parceiro=${partner.id}`}
              className="btn btn-secondary"
            >
              Registrar venda para ele
            </Link>
          )}

          {summary.sales.length === 0 ? (
            <p className={styles.muted}>Nenhuma compra ainda.</p>
          ) : (
            <ul className={styles.sales}>
              {summary.sales.slice(0, 8).map((sale) => (
                <li key={sale.id}>
                  <Link href={saleUrl(sale.id)}>
                    <span>
                      Venda nº {sale.number}
                      <small>
                        {formatDate(sale.date)},{' '}
                        {sale.items.reduce(
                          (sum, item) => sum + item.quantity,
                          0,
                        )}{' '}
                        peças
                      </small>
                    </span>
                    <span className="num">{formatMoney(saleTotal(sale))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {(partner.active || !hasSales) && (
            <div className={styles.danger}>
              <p className={styles.dangerTitle}>
                {hasSales ? 'Desativar parceiro' : 'Excluir parceiro'}
              </p>
              <p className={styles.muted}>
                {hasSales
                  ? 'Ele já comprou, então fica guardado como inativo para não perder o histórico.'
                  : 'O parceiro será apagado de vez.'}
              </p>
              {confirmRemove ? (
                <div className={styles.row}>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={remove}
                  >
                    {hasSales ? 'Sim, desativar' : 'Sim, excluir'}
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
                  {hasSales ? 'Desativar' : 'Excluir'}
                </button>
              )}
            </div>
          )}
        </aside>
      )}
    </form>
  );
}
