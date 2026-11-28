import { site, whatsappLink } from '@/data/site';
import styles from './Visit.module.css';

// Contato no formato da etiqueta da marca, pendurada por um barbante
export function Visit() {
  return (
    <section id="visite" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.title}>Venha ver de perto</h2>
          <p className={styles.text}>
            A foto ajuda, mas o tamanho e a cor de um vaso a gente entende mesmo
            ao vivo. Passe na loja ou mande uma mensagem com a foto da sua
            planta.
          </p>
          <a
            href={whatsappLink('Olá! Vim pelo site da Morada Cambuí.')}
            target="_blank"
            rel="noreferrer"
            className={styles.button}
          >
            Mandar mensagem no WhatsApp
          </a>
        </div>

        <div className={styles.tagWrap}>
          <div className={styles.tag}>
            <dl className={styles.window}>
              <div>
                <dt>Endereço</dt>
                <dd>{site.address}</dd>
              </div>
              <div>
                <dt>Horário</dt>
                <dd>{site.hours}</dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>{site.phone}</dd>
              </div>
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={site.instagram} target="_blank" rel="noreferrer">
                    Ver perfil
                  </a>
                </dd>
              </div>
            </dl>
            <p className={styles.brand}>Morada Cambuí</p>
          </div>
        </div>
      </div>
    </section>
  );
}
