import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/data/products';
import styles from './Pot.module.css';

/*
  Um vaso em pé na prateleira, com a etiqueta pendurada embaixo da linha.
  Usado no catálogo e nos "outros modelos" da página do vaso.
  A linha de chão é a borda de baixo de cada vaga, então vagas lado a lado
  formam uma prateleira contínua.
*/
export function Pot({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  return (
    <Link
      href={`/vasos/${product.slug}`}
      className={styles.pot}
      style={{ '--tilt': `${((index * 7) % 5) - 2}deg` } as React.CSSProperties}
    >
      <span className={styles.spot}>
        <Image
          src={product.image}
          alt=""
          width={product.size.width}
          height={product.size.height}
          className={styles.photo}
          sizes="200px"
        />
      </span>
      <span className={styles.hang}>
        <span className={styles.tag}>{product.name}</span>
      </span>
    </Link>
  );
}
