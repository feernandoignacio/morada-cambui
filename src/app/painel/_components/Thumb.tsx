import styles from './Thumb.module.css';

// Foto pequena do produto. Sem foto, mostra a inicial do nome.
export function Thumb({
  src,
  name,
  size = 48,
}: {
  src: string | null;
  name: string;
  size?: number;
}) {
  return (
    <span className={styles.thumb} style={{ width: size, height: size }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- fotos enviadas ficam como data URL
        <img
          src={src}
          alt=""
          style={{ width: size * 0.86, height: size * 0.86 }}
        />
      ) : (
        <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
      )}
    </span>
  );
}
