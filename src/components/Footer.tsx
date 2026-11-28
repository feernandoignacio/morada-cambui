import Image from 'next/image';
import Link from 'next/link';
import { navLinks, site, whatsappLink } from '@/data/site';
import { InstagramIcon, WhatsappIcon } from './Icons';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <Image
          src="/images/marca/logo-horizontal-creme.webp"
          alt="Morada Cambuí"
          width={900}
          height={216}
          className={styles.logo}
        />

        <nav aria-label="Rodapé">
          <ul className={styles.links}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.social}>
          <a
            href={whatsappLink('Olá! Vim pelo site da Morada Cambuí.')}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
          >
            <WhatsappIcon />
          </a>
          <a
            href={site.instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <InstagramIcon />
          </a>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} Morada Cambuí</p>
        <p>
          Desenvolvido por{' '}
          <a href="mailto:lfernando.dev@outlook.com">Lucas Fernando</a>
        </p>
      </div>
    </footer>
  );
}
