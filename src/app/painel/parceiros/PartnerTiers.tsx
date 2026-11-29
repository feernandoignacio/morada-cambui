'use client';

import { useState } from 'react';
import { formatPercent } from '@/lib/format';
import { actions } from '@/lib/store';
import type { PartnerTier } from '@/lib/types';
import styles from './PartnerTiers.module.css';

type Draft = { minPieces: string; percent: string };

const toDraft = (tiers: PartnerTier[]): Draft[] =>
  tiers.map((tier) => ({
    minPieces: String(tier.minPieces),
    percent: String(Math.round(tier.percent * 1000) / 10).replace('.', ','),
  }));

// As três faixas de desconto por quantidade, com edição no próprio lugar
export function PartnerTiers({ tiers }: { tiers: PartnerTier[] }) {
  const sorted = [...tiers].sort((a, b) => a.minPieces - b.minPieces);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft[]>(toDraft(sorted));
  const [error, setError] = useState('');

  const change = (index: number, key: keyof Draft, value: string) => {
    setDraft((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    );
  };

  const save = () => {
    const parsed = draft.map((item) => ({
      minPieces: Number(item.minPieces),
      percent: Number(item.percent.replace(',', '.')),
    }));
    const badPieces = parsed.some(
      (item) => !Number.isInteger(item.minPieces) || item.minPieces < 1,
    );
    const badPercent =
      draft.some((item) => !item.percent.trim()) ||
      parsed.some(
        (item) =>
          !Number.isFinite(item.percent) ||
          item.percent < 0 ||
          item.percent > 90,
      );
    const outOfOrder = parsed.some(
      (item, i) => i > 0 && item.minPieces <= parsed[i - 1].minPieces,
    );
    if (badPieces) return setError('Use números inteiros de peças, 1 ou mais.');
    if (badPercent) return setError('Use porcentagens entre 0 e 90.');
    if (outOfOrder)
      return setError(
        'Cada faixa precisa começar com mais peças que a anterior.',
      );

    actions.savePartnerTiers(
      sorted.map((tier, i) => ({
        label: tier.label,
        minPieces: parsed[i].minPieces,
        percent: Math.round(parsed[i].percent * 10) / 1000,
      })),
    );
    setError('');
    setEditing(false);
  };

  const cancel = () => {
    setDraft(toDraft(sorted));
    setError('');
    setEditing(false);
  };

  return (
    <section className={styles.box} aria-labelledby="faixas">
      <div className={styles.head}>
        <div>
          <h2 id="faixas" className={styles.title}>
            Desconto por quantidade
          </h2>
          <p className={styles.text}>
            Na venda para um parceiro, o desconto entra sozinho pela quantidade
            de peças. Valores provisórios, ajuste quando os descontos forem
            definidos.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setDraft(toDraft(sorted));
              setEditing(true);
            }}
          >
            Editar faixas
          </button>
        )}
      </div>

      <ul className={styles.tiers}>
        {sorted.map((tier, i) => {
          const next = sorted[i + 1];
          return (
            <li key={tier.label} className={styles.tier}>
              <span className={styles.label}>{tier.label}</span>
              {editing ? (
                <div className={styles.inputs}>
                  <label className="field">
                    <span>A partir de</span>
                    <span className={styles.unit}>
                      <input
                        className="input num"
                        inputMode="numeric"
                        value={draft[i].minPieces}
                        onChange={(event) =>
                          change(i, 'minPieces', event.target.value)
                        }
                      />
                      peças
                    </span>
                  </label>
                  <label className="field">
                    <span>Desconto</span>
                    <span className={styles.unit}>
                      <input
                        className="input num"
                        inputMode="decimal"
                        value={draft[i].percent}
                        onChange={(event) =>
                          change(i, 'percent', event.target.value)
                        }
                      />
                      %
                    </span>
                  </label>
                </div>
              ) : (
                <>
                  <span className={`${styles.percent} num`}>
                    {formatPercent(tier.percent)}
                  </span>
                  <span className={styles.range}>
                    {next
                      ? `De ${tier.minPieces} a ${next.minPieces - 1} peças`
                      : `${tier.minPieces} peças ou mais`}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>

      {editing && (
        <div className={styles.actions}>
          {error && <p className="error">{error}</p>}
          <button type="button" className="btn btn-primary" onClick={save}>
            Salvar faixas
          </button>
          <button type="button" className="btn btn-quiet" onClick={cancel}>
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}
