import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'Manzap - O Superman Sônico do WhatsApp',
  description: 'Call Center, CRM, Loja Virtual, Link na Bio, Pagamentos e IAs integrados no WhatsApp',
  keywords: 'whatsapp, call center, crm, loja virtual, chatbot, ia, pix, crypto',
  authors: [{ name: 'Manzap' }],
  openGraph: {
    title: 'Manzap',
    description: 'O Superman Sônico do WhatsApp',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
