import type { Metadata, Viewport } from 'next';
import './globals.css';
import { site } from '@/config/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Carros seminovos em Curitiba`, template: `%s | ${site.name}` },
  description:
    'Estoque de carros e motos seminovos da Everest Automóveis, no Boqueirão, em Curitiba. Veja fotos, preços e fale direto com a equipe.',
  applicationName: site.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#090909',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
