import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pot } from '@/components/Pot';
import { products } from '@/data/catalog';
import { typeLabel } from '@/data/products';
import { whatsappLink } from '@/data/site';
import styles from './page.module.css';

function findProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

// Uma página pronta para cada vaso, gerada no build
export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/vasos/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) return {};
  const title = `${product.name} | Morada Cambuí`;
  return {
    title,
    description: product.description,
    alternates: { canonical: `/vasos/${product.slug}` },
    openGraph: {
      title,
      description: product.description,
      url: `/vasos/${product.slug}`,
      images: [{ url: product.image, ...product.size, alt: product.name }],
    },
  };
}

export default async function ProductPage({
  params,
}: PageProps<'/vasos/[slug]'>) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();

  const type = typeLabel(product.type);
  // Outros modelos do mesmo tipo, para continuar escolhendo
  const related = products
    .filter((item) => item.type === product.type && item.slug !== product.slug)
    .slice(0, 6);

  return (
    <main>
      <section className={styles.product}>
        {/* O vaso em pé, debaixo da copa, como na página inicial */}
        <div className={styles.stage}>
          <div className={styles.tree} aria-hidden="true" />
          <Image
            src={product.image}
            alt={product.name}
            width={product.size.width}
            height={product.size.height}
            className={styles.photo}
            priority
          />
        </div>

        <div className={styles.details}>
          <nav aria-label="Caminho" className={styles.trail}>
            <Link href="/vasos">Catálogo</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/vasos?tipo=${product.type}`}>{type}</Link>
          </nav>

          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.description}>{product.description}</p>

          {product.measure && (
            <figure className={styles.measure}>
              <Image
                src={product.measure}
                alt={`Silhueta do ${product.name} ao lado de uma referência de tamanho`}
                width={446}
                height={300}
              />
              <figcaption>
                Tamanho de referência. Para as medidas exatas, fale com a gente.
              </figcaption>
            </figure>
          )}

          <div className={styles.actions}>
            <a
              href={whatsappLink(
                `Olá! Vim pelo site e quero saber mais sobre o ${product.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className={styles.primary}
            >
              Perguntar sobre este modelo
            </a>
            <Link href="/vasos" className={styles.secondary}>
              Voltar ao catálogo
            </Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className={styles.related}>
          <h2 className={styles.relatedTitle}>
            Outros modelos de {type.toLowerCase()}
          </h2>
          <ul className={styles.shelf}>
            {related.map((item, index) => (
              <li key={item.slug}>
                <Pot product={item} index={index} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
