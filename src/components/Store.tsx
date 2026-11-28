import Image from 'next/image';
import styles from './Store.module.css';

// Sobre a loja. Texto provisório: confirmar com o dono
export function Store() {
  return (
    <section id="a-loja" className={styles.section}>
      <div className={styles.inner}>
        <Image
          src="/images/marca/selo-creme.webp"
          alt="Selo da Morada Cambuí"
          width={600}
          height={600}
          className={styles.seal}
        />
        <div className={styles.text}>
          <h2 className={styles.title}>Vaso também é casa.</h2>
          <p>
            A Morada Cambuí nasceu de quem trabalha com plantas todos os dias. A
            ideia é simples: ajudar você a encontrar o vaso certo para cada
            planta e para cada canto da casa, sem pressa e com conversa.
          </p>
          <p>
            O nome vem do cambuí, árvore nativa que abre a copa larga e faz
            sombra para tudo o que cresce embaixo dela. É isso que um bom vaso
            faz pela planta.
          </p>
        </div>
      </div>
    </section>
  );
}
