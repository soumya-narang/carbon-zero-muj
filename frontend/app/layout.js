import { Suspense } from 'react';
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import Nav from '@/components/Nav';

// Same typefaces as the MUJ Net-Zero Dashboard prototype.
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const plexSans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-sans' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono' });

export const metadata = {
  title: 'MUJ Net-Zero Tracker',
  description: 'Carbon emission tracking for Manipal University Jaipur',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        {/* AuthProvider renders only in the browser; this is the fallback until then. */}
        <Suspense fallback={<div className="loading">Loading…</div>}>
          <AuthProvider>
            <Nav />
            {children}
          </AuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
