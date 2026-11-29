'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppVersion } from './UpdateNotice';
import styles from './Sidebar.module.css';

const LINKS = [
  { href: '/painel', label: 'Visão geral', ready: true },
  { href: '/painel/produtos', label: 'Produtos', ready: true },
  { href: '/painel/estoque', label: 'Estoque', ready: true },
  { href: '/painel/vendas', label: 'Vendas', ready: true },
  { href: '/painel/parceiros', label: 'Parceiros', ready: true },
  { href: '/painel/relatorios', label: 'Relatórios', ready: true },
];

export function Sidebar() {
  // Sem a barra do final, que o app e a Vercel colocam nos endereços
  const pathname = usePathname().replace(/\/$/, '') || '/';
  const version = useAppVersion();

  // "Visão geral" só fica marcada na própria página; as outras valem para as subpáginas
  const isActive = (href: string) =>
    href === '/painel' ? pathname === href : pathname.startsWith(href);

  return (
    <aside className={styles.sidebar}>
      <Link href="/painel" className={styles.logo} aria-label="Visão geral">
        <Image
          src="/images/marca/logo-horizontal-creme.webp"
          alt="Morada Cambuí"
          width={900}
          height={216}
          priority
        />
      </Link>

      <nav aria-label="Painel">
        <ul className={styles.links}>
          {LINKS.map((link) => (
            <li key={link.href}>
              {link.ready ? (
                <Link
                  href={link.href}
                  className={styles.link}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ) : (
                <span className={`${styles.link} ${styles.soon}`}>
                  {link.label}
                  <small>em breve</small>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <p className={styles.credit}>
        Desenvolvido por Lucas Fernando
        {version && <span>Versão {version}</span>}
      </p>
    </aside>
  );
}
