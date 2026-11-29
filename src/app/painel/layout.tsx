import Image from 'next/image';
import Link from 'next/link';
import { SampleNotice } from './_components/SampleNotice';
import { Tabs } from './_components/Tabs';
import { Today } from './_components/Today';
import styles from './layout.module.css';

// O painel é um caderno de balcão em cima da mesa: a página creme e as abas de divisória na borda
export default function PanelLayout({ children }: LayoutProps<'/painel'>) {
  return (
    <div className={styles.desk}>
      <div className={styles.notebook}>
        <div className={styles.page}>
          <header className={styles.top}>
            <Link href="/painel" aria-label="Visão geral">
              <Image
                src="/images/marca/logo-horizontal-verde.webp"
                alt="Morada Cambuí"
                width={900}
                height={216}
                className={styles.logo}
                priority
              />
            </Link>
            <Today />
          </header>
          <SampleNotice />
          <main className={styles.content}>{children}</main>
          <footer className={styles.credit}>
            Desenvolvido por Lucas Fernando
          </footer>
        </div>
        <Tabs />
      </div>
    </div>
  );
}
