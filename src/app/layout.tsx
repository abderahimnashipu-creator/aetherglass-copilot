import type { Metadata, Viewport } from 'next';
import { Inter, IBM_Plex_Sans_Arabic } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AetherGlass Copilot | Spatial AI Voice & Fintech HUD',
  description:
    'Interactive spatial glassmorphism AI Concierge, bilingual English/Arabic RTL assistant, and instant payment HUD engineered by Salam Digital Studio.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#090d16',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${ibmArabic.variable}`}>
      <body className="min-h-screen bg-[#070b14] text-white antialiased selection:bg-cyan-400/30 selection:text-cyan-100 overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
