'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};

// Data de hoje no canto da página, como quem anota o dia no caderno
export function Today() {
  const text = useSyncExternalStore(
    noop,
    () =>
      new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date()),
    () => '',
  );
  return (
    <p style={{ fontFamily: 'var(--font-title), serif', fontSize: '1.35rem' }}>
      {text}
    </p>
  );
}
