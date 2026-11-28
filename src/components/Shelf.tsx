'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import type { Product } from '@/data/products';
import styles from './Shelf.module.css';

// Fotos encolhidas para caber debaixo da copa, mantendo a diferença de altura entre os modelos
const SCALE = 0.86;

/*
  Prateleira da página inicial: todos os modelos em pé na mesma linha de chão,
  debaixo da copa do cambuí, cada um com sua etiqueta pendurada.
  Dá para arrastar com o mouse, deslizar no celular ou usar as setas.
*/
export function Shelf({ products }: { products: Product[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  // Guarda o arraste com o mouse; se arrastou, o clique no vaso é ignorado
  const drag = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
  });

  const scrollByPage = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({
      left: direction * list.clientWidth * 0.7,
      behavior: 'smooth',
    });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || !listRef.current) return;
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: listRef.current.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    if (!drag.current.active || !list) return;
    const distance = event.clientX - drag.current.startX;
    if (Math.abs(distance) > 5) drag.current.moved = true;
    list.scrollLeft = drag.current.startScroll - distance;
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  const onClickCapture = (event: React.MouseEvent) => {
    if (drag.current.moved) {
      event.preventDefault();
      drag.current.moved = false;
    }
  };

  return (
    <div className={styles.stage}>
      <div className={styles.tree} aria-hidden="true" />

      <ul
        ref={listRef}
        className={styles.shelf}
        aria-label="Modelos da loja"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
      >
        {products.map((product, index) => (
          <li
            key={product.slug}
            className={styles.item}
            // Ordem da entrada e um leve giro diferente em cada etiqueta
            style={
              {
                '--i': Math.min(index, 16),
                '--tilt': `${((index * 7) % 5) - 2}deg`,
              } as React.CSSProperties
            }
          >
            <Link href={`/vasos/${product.slug}`} className={styles.link}>
              <Image
                src={product.image}
                alt=""
                width={product.size.width}
                height={product.size.height}
                style={
                  {
                    '--w': `${Math.round(product.size.width * SCALE)}px`,
                    '--h': `${Math.round(product.size.height * SCALE)}px`,
                  } as React.CSSProperties
                }
                className={styles.photo}
                draggable={false}
                priority={index < 8}
              />
              <span className={styles.hang}>
                <span className={styles.tag}>{product.name}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.ground} aria-hidden="true" />

      <div className={styles.controls}>
        <p className={styles.hint}>
          Arraste a prateleira para ver os {products.length} modelos
        </p>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => scrollByPage(-1)}
          aria-label="Ver modelos anteriores"
        >
          <svg viewBox="0 0 20 12" aria-hidden="true">
            <path d="M7 1 2 6l5 5M2 6h17" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => scrollByPage(1)}
          aria-label="Ver próximos modelos"
        >
          <svg viewBox="0 0 20 12" aria-hidden="true">
            <path d="m13 1 5 5-5 5M18 6H1" />
          </svg>
        </button>
      </div>
    </div>
  );
}
