import type { Channel } from '@/lib/channels';
import styles from './ChannelIcon.module.css';

/*
  Ícones simples para cada canal (não são os logos oficiais das marcas).
  Para usar os logos oficiais, salve os arquivos em public/images/canais
  e troque este componente por uma <img>.
*/
const COLORS: Record<Exclude<Channel, 'loja'>, string> = {
  site: '#2e4130',
  mercadolivre: '#2d3277',
  shopee: '#ee4d2d',
  tiktok: '#111111',
};

export function ChannelIcon({
  channel,
}: {
  channel: Exclude<Channel, 'loja'>;
}) {
  // Site: a árvore do logo da Morada Cambuí, em creme sobre o verde
  if (channel === 'site') {
    return (
      <span
        aria-hidden="true"
        style={{
          display: 'grid',
          placeItems: 'center',
          flex: 'none',
          width: 36,
          height: 36,
          borderRadius: 9,
          background: COLORS.site,
        }}
      >
        <span className={styles.tree} />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{
        display: 'grid',
        placeItems: 'center',
        flex: 'none',
        width: 36,
        height: 36,
        borderRadius: 9,
        background: COLORS[channel],
        color: channel === 'mercadolivre' ? '#ffe600' : '#fff',
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {channel === 'mercadolivre' && (
          <>
            <path d="M3 12V4h8l10 10-8 8-10-10z" />
            <circle cx="7.5" cy="8.5" r="1.5" />
          </>
        )}
        {channel === 'shopee' && (
          <>
            <path d="M5 8h14l-1 12H6L5 8z" />
            <path d="M9 8a3 3 0 0 1 6 0" />
          </>
        )}
        {channel === 'tiktok' && (
          <>
            <path d="M9 18V6l10-2v12" />
            <circle cx="7" cy="18" r="2" />
            <circle cx="17" cy="16" r="2" />
          </>
        )}
      </svg>
    </span>
  );
}
