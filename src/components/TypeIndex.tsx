import Image from 'next/image';
import Link from 'next/link';
import { products } from '@/data/catalog';
import { PRODUCT_TYPES } from '@/data/products';
import styles from './TypeIndex.module.css';

// Fotos bem menores que na prateleira de cima
const SCALE = 0.42;

// Cada tipo é uma prateleira: o nome à esquerda e alguns modelos em pé na linha
export function TypeIndex() {
  const groups = PRODUCT_TYPES.map((type) => ({
    ...type,
    items: products.filter((product) => product.type === type.value),
  })).filter((group) => group.items.length > 0);

  return (
    <section id="tipos" className={styles.section}>
      <h2 className={styles.heading}>Procure por tipo</h2>

      <ul className={styles.list}>
        {groups.map((group) => (
          <li key={group.value}>
            <Link href={`/vasos?tipo=${group.value}`} className={styles.row}>
              <span className={styles.name}>{group.label}</span>
              <span className={styles.count}>
                {group.items.length}{' '}
                {group.items.length === 1 ? 'modelo' : 'modelos'}
              </span>
              <span className={styles.pots} aria-hidden="true">
                {group.items.slice(0, 5).map((product) => (
                  <Image
                    key={product.slug}
                    src={product.image}
                    alt=""
                    width={product.size.width}
                    height={product.size.height}
                    style={{
                      width: Math.round(product.size.width * SCALE),
                      height: Math.round(product.size.height * SCALE),
                    }}
                  />
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
