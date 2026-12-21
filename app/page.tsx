import { projects } from '@/content/projects';
import { profile } from '@/content/profile';
import { bookLooks } from '@/content/library';
import { readNights } from '@/lib/flow';
import { Flow, type Token } from '@/components/flow/Flow';
import nightsFile from '@/data/nights.json';

/** The real app icons where there is one; a letter until there is. */
const appIcons: Token[] = [
  { icon: '/icon-maak.png', alt: 'MÄÄK' },
  { icon: '/icon-bibelrosten.png', alt: 'Bibelrösten' },
  { icon: '/icon-hittegods.png', alt: 'Hittegods' },
  { letter: 'C', alt: 'Crava' },
  { letter: 'H', alt: 'HAND' },
];

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/**
 * The home page as one scroll story (D-004): the computer with Enhet Studio
 * on its screen, about me, the machine's nights, the shelf, say hi.
 */
export default function Home() {
  const about: Token[] = [
    "Hi, I'm ",
    { em: profile.name },
    `, a builder in ${profile.location} who takes a product the whole way: the interface, the database, the release, the store listing, and the words. I build apps on my own `,
    ...appIcons,
    ', and I run a room where men talk.',
  ];

  const instagram = profile.instagram ? `@${strip(profile.instagram).split('/').pop()}` : null;
  const hi: Token[] = [
    'Want to build something ',
    { em: 'together?' },
    ...(profile.email ? [' Email me at ', { link: profile.email, href: `mailto:${profile.email}`, pill: true }] : []),
    ...(profile.email && instagram ? [' or say hi on Instagram, '] : instagram ? [' Say hi on Instagram, '] : []),
    ...(instagram && profile.instagram ? [{ link: instagram, href: profile.instagram, em: true }] : []),
    '.',
  ];

  return (
    <Flow
      handle={`@${profile.handle.toLowerCase()} · ${profile.location.toLowerCase()}`}
      statement={profile.statement}
      about={about}
      hi={hi}
      more={[
        { label: 'More about me', href: '/about/' },
        { label: 'Every project', href: '/work/' },
        { label: 'Writing', href: '/writing/' },
        { label: 'Every way to reach me', href: '/contact/' },
        { label: `github.com/${profile.handle}`, href: profile.github },
      ]}
      enhet={{ ...profile.enhetStudio, still: '/enhet-studio.jpg' }}
      nights={readNights(nightsFile.rutor)}
      books={projects.map((p) => ({
        slug: p.slug,
        name: p.name,
        statusLabel: p.statusLabel,
        summary: p.summary,
        color: bookLooks[p.slug].color,
        link: p.link,
      }))}
    />
  );
}
