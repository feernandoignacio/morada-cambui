import { Sidebar } from './_components/Sidebar';
import { SampleNotice } from './_components/SampleNotice';
import styles from './layout.module.css';

export default function PanelLayout({ children }: LayoutProps<'/painel'>) {
  return (
    <div className={styles.shell}>
      <Sidebar />
      <main className={styles.main}>
        <SampleNotice />
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
