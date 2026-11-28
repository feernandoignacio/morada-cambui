import Link from 'next/link';
import { products } from '@/data/catalog';
import { whatsappLink } from '@/data/site';
import { Shelf } from './Shelf';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero}>
      <Shelf products={products} />

      <div className={styles.caption}>
        <h1 className={styles.title}>Toda planta merece uma boa morada.</h1>
        <div className={styles.side}>
          <p className={styles.text}>
            Vasos, cachepôs e peças de jardim escolhidos para durar e para fazer
            casa. Escolha na prateleira e fale com a gente pelo WhatsApp.
          </p>
          <div className={styles.actions}>
            <Link href="/vasos" className={styles.primary}>
              Ver o catálogo
            </Link>
            <a
              href={whatsappLink(
                'Olá! Vim pelo site e quero escolher um vaso.',
              )}
              target="_blank"
              rel="noreferrer"
              className={styles.secondary}
            >
              Pedir ajuda para escolher
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
