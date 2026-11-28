import Link from 'next/link';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.empty} aria-hidden="true" />
      <h1 className={styles.title}>Essa vaga da prateleira está vazia</h1>
      <p className={styles.text}>
        O endereço pode ter mudado ou o modelo saiu do catálogo.
      </p>
      <Link href="/vasos" className={styles.link}>
        Ver o catálogo
      </Link>
    </main>
  );
}
