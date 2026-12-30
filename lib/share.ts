import type { Metadata } from 'next';
import { profile } from '../content/profile';

const title = `${profile.name}, ${profile.role.toLowerCase()}`;

/**
 * What every page shows when its link is shared. Next replaces the layout's
 * `openGraph` when a page sets its own, it does not merge them, so a page that
 * sets one spreads this first or loses the image.
 */
export const share = {
  type: 'website',
  siteName: profile.siteName,
  title,
  description: profile.statement,
  locale: 'en',
  // './' is the route being rendered, as for the canonical in the layout.
  url: './',
  images: [{ url: '/og.png', width: 1200, height: 630, alt: title }],
} satisfies Metadata['openGraph'];
