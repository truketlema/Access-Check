import type { Metadata } from 'next';
import { IBM_Plex_Mono, Plus_Jakarta_Sans, Public_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-public-sans',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
});

export const metadata: Metadata = {
  title: 'AccessCheck — Making the Web Accessible to Everyone',
  description:
    'Open-source web accessibility auditing platform to scan websites, understand WCAG violations, review actionable fixes, and track improvements.',
  openGraph: {
    title: 'AccessCheck — Making the Web Accessible to Everyone',
    description:
      'Open-source web accessibility auditing platform to scan websites, understand WCAG violations, review actionable fixes, and track improvements.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakartaSans.variable} ${publicSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-[#070706] text-[#F7F3E8] antialiased selection:bg-[#D4AF37]/30 selection:text-[#FFF8DC]">
        {children}
      </body>
    </html>
  );
}
