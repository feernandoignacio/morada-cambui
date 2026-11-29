'use client';

import { useState } from 'react';
import { actions, usePanelData } from '@/lib/store';
import styles from './SampleNotice.module.css';

// Faixa no topo enquanto o painel estiver com os produtos de exemplo
export function SampleNotice() {
  const data = usePanelData();
  const [confirming, setConfirming] = useState(false);

  if (!data?.sample) return null;

  return (
    <div className={styles.notice} role="status">
      <p>
        Você está vendo produtos, preços e quantidades de exemplo. Quando for
        usar de verdade, apague os exemplos e cadastre os produtos da loja.
      </p>
      {confirming ? (
        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => actions.clearSample()}
          >
            Apagar todos os exemplos
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => setConfirming(false)}
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setConfirming(true)}
        >
          Começar do zero
        </button>
      )}
    </div>
  );
}
