import Image from 'next/image';
import Link from 'next/link';
import { navLinks, whatsappLink } from '@/data/site';
import { WhatsappIcon } from './Icons';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          href="/"
          className={styles.logo}
          aria-label="Morada Cambuí, início"
        >
          <Image
            src="/images/marca/logo-horizontal-verde.webp"
            alt=""
            width={900}
            height={216}
            priority
          />
        </Link>

        <nav aria-label="Principal" className={styles.nav}>
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={whatsappLink('Olá! Vim pelo site da Morada Cambuí.')}
          target="_blank"
          rel="noreferrer"
          className={styles.whatsapp}
        >
          <WhatsappIcon size={18} />
          <span>WhatsApp</span>
        </a>
      </div>
    </header>
  );
}
