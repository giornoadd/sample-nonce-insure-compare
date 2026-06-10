import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'เช็กเบี้ยประกันรถยนต์ — Nonce Protected Form Demo',
  description:
    'Sample project demonstrating session_id nonce verification for bot protection. Built with Next.js + NestJS.',
  keywords: 'nonce, session, bot protection, form security, Next.js, NestJS',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>
        {/* Decorative orbs */}
        <div className="orb orb-1" aria-hidden="true" />
        <div className="orb orb-2" aria-hidden="true" />
        <div className="orb orb-3" aria-hidden="true" />

        {children}
      </body>
    </html>
  );
}
