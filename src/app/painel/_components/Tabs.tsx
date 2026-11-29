'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Tabs.module.css';

// Abas de divisória presas na borda da página, cada uma com uma cor da marca
const TABS = [
  { href: '/painel', label: 'Visão geral', color: 'var(--verde)', ready: true },
  {
    href: '/painel/produtos',
    label: 'Produtos',
    color: 'var(--folha)',
    ready: true,
  },
  {
    href: '/painel/estoque',
    label: 'Estoque',
    color: 'var(--salvia)',
    ready: false,
  },
  {
    href: '/painel/vendas',
    label: 'Vendas',
    color: 'var(--terracota)',
    ready: false,
  },
  {
    href: '/painel/relatorios',
    label: 'Relatórios',
    color: '#8a6a3f',
    ready: false,
  },
];

export function Tabs() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === '/painel' ? pathname === href : pathname.startsWith(href);

  return (
    <nav aria-label="Painel" className={styles.tabs}>
      <ul>
        {TABS.map((tab) => (
          <li key={tab.href}>
            {tab.ready ? (
              <Link
                href={tab.href}
                className={styles.tab}
                style={{ '--tab': tab.color } as React.CSSProperties}
                aria-current={isActive(tab.href) ? 'page' : undefined}
              >
                {tab.label}
              </Link>
            ) : (
              <span
                className={`${styles.tab} ${styles.soon}`}
                style={{ '--tab': tab.color } as React.CSSProperties}
              >
                {tab.label}
                <small>em breve</small>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
