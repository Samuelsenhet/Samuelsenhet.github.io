import type { Metadata, Viewport } from 'next';
import { Cormorant_Upright, Familjen_Grotesk, IBM_Plex_Mono } from 'next/font/google';
import { profile } from '@/content/profile';
import { Nav } from '@/components/Nav';
import { Turn } from '@/components/Turn';
import './globals.css';

const familjen = Familjen_Grotesk({
  subsets: ['latin'],
  variable: '--font-familjen',
  display: 'swap',
});

const cormorant = Cormorant_Upright({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: `${profile.name}, ${profile.role.toLowerCase()}`,
    template: `%s, ${profile.name}`,
  },
  description: profile.statement,
  openGraph: {
    type: 'website',
    siteName: profile.siteName,
    title: `${profile.name}, ${profile.role.toLowerCase()}`,
    description: profile.statement,
    locale: 'en',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: `${profile.name}, ${profile.role.toLowerCase()}` }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  /**
   * './' resolves against the route being rendered, so every page is its own
   * canonical. A literal '/' here is inherited by every child, which tells a
   * search engine the whole site is a duplicate of the home page.
   */
  alternates: { canonical: './' },
};

/* Light, as most of the site is. The project list and each project set their own. */
export const viewport: Viewport = {
  themeColor: '#f1f4f7',
};

/**
 * Before first paint: pins the home page's story (flow/stage.ts), and sets the
 * About page's list where its motion begins, so neither is seen to change. If
 * the page's own script never runs, the class comes off again after four
 * seconds and everything is readable.
 */
const armScript = `(function(){var p=location.pathname,d=document.documentElement.classList,c=p==='/'?'flow-js':p==='/about/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'about-js':'';if(!c)return;d.add(c);setTimeout(function(){if(!window.__flow)d.remove(c)},4000)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${familjen.variable} ${plexMono.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: armScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: profile.name,
              jobTitle: profile.role,
              url: profile.siteUrl,
              sameAs: [profile.github, profile.linkedin, profile.instagram].filter(Boolean),
              address: { '@type': 'PostalAddress', addressCountry: 'SE' },
            }),
          }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-raised focus:text-text focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <main id="main">{children}</main>
        <Nav />
        <Turn />
      </body>
    </html>
  );
}
