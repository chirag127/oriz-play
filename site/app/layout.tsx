import { AdsProvider } from '@chirag127/oriz-ads';
import { shellClasses, themeInitScript } from '@chirag127/oriz-react';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/shell/SiteShell';
import { playMetadata } from '@/lib/seo';
import './globals.css';

export const metadata: Metadata = {
  ...playMetadata(),
  manifest: '/play/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f5f0' },
    { media: '(prefers-color-scheme: dark)', color: '#111820' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: tiny theme init script prevents a flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={shellClasses.frame.body}>
        {/* Auto ads stay off: they would place ads on AI screens, which Play never allows. */}
        <AdsProvider
          enabled={false}
          client={undefined}
          consentRevision={1}
          routeClass="children"
          autoAds={false}
        >
          <SiteShell>{children}</SiteShell>
        </AdsProvider>
      </body>
    </html>
  );
}
