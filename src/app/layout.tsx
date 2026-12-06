import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { siteConfig } from '../config/site';
import '../styles.css';

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon_16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon_32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon_48x48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [{ url: '/favicon_256x256.png', sizes: '256x256', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko" data-theme={siteConfig.defaultTheme}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
