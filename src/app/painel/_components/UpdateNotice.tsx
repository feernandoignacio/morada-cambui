'use client';

import { useEffect, useState } from 'react';
import { desktopApi, type UpdateStatus } from '@/lib/desktop';
import styles from './UpdateNotice.module.css';

// Versão do app instalado (no navegador não aparece)
export function useAppVersion() {
  const [version, setVersion] = useState('');
  useEffect(() => {
    desktopApi()
      ?.getVersion()
      .then(setVersion)
      .catch(() => undefined);
  }, []);
  return version;
}

// O app procura versão nova sozinho. Quando ela já foi baixada, aparece este aviso
export function UpdateNotice() {
  const [status, setStatus] = useState<UpdateStatus>({ state: 'idle' });

  useEffect(() => {
    const api = desktopApi();
    if (!api) return;
    api
      .getUpdateStatus()
      .then(setStatus)
      .catch(() => undefined);
    return api.onUpdateStatus(setStatus);
  }, []);

  if (status.state !== 'ready') return null;

  return (
    <div className={styles.bar} role="status">
      <p>
        A versão {status.version} do painel já foi baixada. Reinicie para
        atualizar, seus dados continuam iguais.
      </p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => desktopApi()?.installUpdate()}
      >
        Reiniciar e atualizar
      </button>
    </div>
  );
}
