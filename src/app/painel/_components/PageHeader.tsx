import styles from './PageHeader.module.css';

type Props = {
  title: string;
  text?: string;
  children?: React.ReactNode; // botões à direita
};

export function PageHeader({ title, text, children }: Props) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {text && <p className={styles.text}>{text}</p>}
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
