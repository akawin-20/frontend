import type { Metadata } from 'next';
import { IBM_Plex_Sans_Thai } from 'next/font/google';
import './globals.css';

const ibmPlexThai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-thai',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AutoWork — Workspace อัตโนมัติครบวงจร',
  description: 'รวมใบสรุปงานลูกค้า แชท จัดตารางเวลาอัตโนมัติ และวิเคราะห์การเงินในแพลตฟอร์มเดียว',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={ibmPlexThai.variable}>
      <body className="antialiased min-h-screen bg-canvas text-ink">{children}</body>
    </html>
  );
}
