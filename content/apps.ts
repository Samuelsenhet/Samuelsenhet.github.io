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
  { slug: 'maak', name: 'MÄÄK', letter: 'M', icon: '/icon-maak.png', white: true, on: [0.4702, 0.1751, 0.0406] },
  { slug: 'bibelrosten', name: 'Bibelrösten', letter: 'B', icon: '/icon-bibelrosten.png', on: [0.4702, 0.2684, 0.0406] },
  { slug: 'hittegods', name: 'Hittegods', letter: 'H', icon: '/icon-hittegods.png', on: [0.4107, 0.2684, 0.0406] },
  { slug: 'crava', name: 'Crava', letter: 'C', icon: '/icon-crava.png', on: [0.5757, 0.5786, 0.0152] },
  { slug: 'hand', name: 'HAND', letter: 'H', tile: 'linear-gradient(160deg, #8a8f9c, #3c404a)', on: [0.5919, 0.5786, 0.0152] },
];
