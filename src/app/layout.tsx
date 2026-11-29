import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Montserrat, a mesma fonte do Yovel: fácil de ler em números e tabelas
const montserrat = localFont({
  variable: '--font-body',
  src: [
    { path: '../fonts/montserrat-latin-400-normal.woff2', weight: '400' },
    { path: '../fonts/montserrat-latin-500-normal.woff2', weight: '500' },
    { path: '../fonts/montserrat-latin-600-normal.woff2', weight: '600' },
    { path: '../fonts/montserrat-latin-700-normal.woff2', weight: '700' },
  ],
});

export const metadata: Metadata = {
  title: 'Painel | Morada Cambuí',
  description: 'Produtos, estoque e vendas da Morada Cambuí.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
