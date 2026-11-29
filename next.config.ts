import type { NextConfig } from 'next';

// O painel é gerado como páginas prontas na pasta out/. A mesma pasta serve
// para a Vercel e para o app de desktop (Electron), que abre os arquivos direto.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
