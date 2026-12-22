/**
 * The apps' faces: the real icon where there is one, a letter until there is.
 * They travel through the home page, and stand for their project elsewhere.
 */
export type App = {
  slug: string;
  name: string;
  letter: string;
  icon?: string;
  /** The icon is a drawing on nothing, and needs white behind it. */
  white?: boolean;
  /** The middle of the icon on Enhet Studio's home page (public/enhet-studio.jpg), as shares of the picture. */
  on?: [number, number];
};

export const apps: App[] = [
  { slug: 'maak', name: 'MÄÄK', letter: 'M', icon: '/icon-maak.png', white: true, on: [0.5888, 0.1749] },
  { slug: 'bibelrosten', name: 'Bibelrösten', letter: 'B', icon: '/icon-bibelrosten.png', on: [0.5888, 0.2682] },
  { slug: 'hittegods', name: 'Hittegods', letter: 'H', icon: '/icon-hittegods.png', on: [0.5293, 0.2682] },
  { slug: 'crava', name: 'Crava', letter: 'C' },
  { slug: 'hand', name: 'HAND', letter: 'H' },
];
