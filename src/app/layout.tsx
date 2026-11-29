import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Fontes da identidade visual, guardadas no projeto (não dependem do Google)
const cormorant = localFont({
  variable: '--font-title',
  src: [
    {
      path: '../fonts/cormorant-garamond-latin-400-normal.woff2',
      weight: '400',
    },
    {
      path: '../fonts/cormorant-garamond-latin-500-normal.woff2',
      weight: '500',
    },
  ],
});

const jost = localFont({
  variable: '--font-body',
  src: [
    { path: '../fonts/jost-latin-400-normal.woff2', weight: '400' },
    { path: '../fonts/jost-latin-500-normal.woff2', weight: '500' },
  ],
});

export const metadata: Metadata = {
  title: 'Painel | Morada Cambuí',
  description: 'Produtos, estoque e vendas da Morada Cambuí.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
