import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LIFT — Workout Log',
  description: 'Ultra-minimalistic iOS PWA gym tracker',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'LIFT',
  },
  formatDetection: {
    telephone: false,
  },
  manifest: 'manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl" className="dark">
      <head>
        <link rel="apple-touch-icon" href="icons/icon-192.png" />
      </head>
      <body className="bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased select-none min-h-screen">
        {children}
      </body>
    </html>
  );
}
