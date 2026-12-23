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
  /** The middle of the icon on Enhet Studio's home page (public/enhet-studio.webp), and its width, as shares of the picture. */
  on: [x: number, y: number, width: number];
  /** The tile behind a letter. */
  tile?: string;
};

export const apps: App[] = [
  { slug: 'maak', name: 'MÄÄK', letter: 'M', icon: '/icon-maak.png', white: true, on: [0.4731, 0.1743, 0.0366] },
  { slug: 'bibelrosten', name: 'Bibelrösten', letter: 'B', icon: '/icon-bibelrosten.png', on: [0.4731, 0.2678, 0.0366] },
  { slug: 'hittegods', name: 'Hittegods', letter: 'H', icon: '/icon-hittegods.png', on: [0.4194, 0.2678, 0.0366] },
  { slug: 'crava', name: 'Crava', letter: 'C', icon: '/icon-crava.png', on: [0.5683, 0.5787, 0.0137] },
  { slug: 'hand', name: 'HAND', letter: 'H', on: [0.5829, 0.5787, 0.0137], tile: 'linear-gradient(160deg, #8a8f9c, #3c404a)' },
];
