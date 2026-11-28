import type { Metadata } from 'next';
import Link from 'next/link';
import { Pot } from '@/components/Pot';
import { products } from '@/data/catalog';
import { PRODUCT_TYPES, type ProductType } from '@/data/products';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Catálogo | Morada Cambuí',
  description:
    'Vasos, bacias, cachepôs, fontes e acessórios da Morada Cambuí. Escolha o modelo e fale com a gente pelo WhatsApp.',
  alternates: { canonical: '/vasos' },
};

// Catálogo em estante: cada tipo é uma prateleira, e o filtro vem no endereço (?tipo=)
export default async function CatalogPage({
  searchParams,
}: PageProps<'/vasos'>) {
  const { tipo } = await searchParams;
  const active = PRODUCT_TYPES.find((type) => type.value === tipo)?.value as
    ProductType | undefined;

  const groups = PRODUCT_TYPES.filter(
    (type) => !active || type.value === active,
  )
    .map((type) => ({
      ...type,
      items: products.filter((product) => product.type === type.value),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <h1 className={styles.title}>Catálogo</h1>
        <p className={styles.text}>
          Escolha o modelo, veja o tamanho de cada um e chame a gente no
          WhatsApp para saber cores e disponibilidade.
        </p>
      </header>

      <nav aria-label="Tipos de produto" className={styles.filters}>
        <ul>
          <li>
            <Link
              href="/vasos"
              scroll={false}
              aria-current={!active ? 'page' : undefined}
            >
              Todos <span>{products.length}</span>
            </Link>
          </li>
          {PRODUCT_TYPES.map((type) => {
            const count = products.filter((p) => p.type === type.value).length;
            if (count === 0) return null;
            return (
              <li key={type.value}>
                <Link
                  href={`/vasos?tipo=${type.value}`}
                  scroll={false}
                  aria-current={active === type.value ? 'page' : undefined}
                >
                  {type.label} <span>{count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {groups.map((group) => (
        <section key={group.value} className={styles.group}>
          <h2 className={styles.groupTitle}>{group.label}</h2>
          <ul className={styles.shelf}>
            {group.items.map((product, index) => (
              <li key={product.slug}>
                <Pot product={product} index={index} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
