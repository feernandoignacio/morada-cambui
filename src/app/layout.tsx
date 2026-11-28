import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SITE_URL } from '@/data/site';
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
    {
      path: '../fonts/cormorant-garamond-latin-400-italic.woff2',
      weight: '400',
      style: 'italic',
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
  metadataBase: new URL(SITE_URL),
  title: 'Morada Cambuí | Vasos, cachepôs e jardim',
  description:
    'Vasos, cachepôs e peças de jardim escolhidos para durar e para fazer casa.',
  openGraph: {
    siteName: 'Morada Cambuí',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${jost.variable}`}
    >
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
