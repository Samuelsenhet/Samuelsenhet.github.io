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
  /** The tile behind a letter. */
  tile?: string;
};

export const apps: App[] = [
  { slug: 'maak', name: 'MÄÄK', letter: 'M', icon: '/icon-maak.png', white: true },
  { slug: 'bibelrosten', name: 'Bibelrösten', letter: 'B', icon: '/icon-bibelrosten.png' },
  { slug: 'hittegods', name: 'Hittegods', letter: 'H', icon: '/icon-hittegods.png' },
  { slug: 'crava', name: 'Crava', letter: 'C', icon: '/icon-crava.png' },
  { slug: 'hand', name: 'HAND', letter: 'H', tile: 'linear-gradient(160deg, #8a8f9c, #3c404a)' },
];
