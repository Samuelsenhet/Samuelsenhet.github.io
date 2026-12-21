import { projects } from '@/content/projects';
import { profile } from '@/content/profile';
import { bookLooks } from '@/content/library';
import { readNights } from '@/lib/flow';
import { Flow, type FlowAd, type Token } from '@/components/flow/Flow';
import nightsFile from '@/data/nights.json';

/** The real app icons where there is one; a letter until there is. */
const appIcons: Token[] = [
  { icon: '/icon-maak.png', alt: 'MÄÄK' },
  { icon: '/icon-bibelrosten.png', alt: 'Bibelrösten' },
  { icon: '/icon-hittegods.png', alt: 'Hittegods' },
  { letter: 'C', alt: 'Crava' },
  { letter: 'H', alt: 'HAND' },
];

/**
 * Enhet Studio's three ads, as pictures of them on enhet-studio.github.io
 * (captured at 2x from its own page; the text is in the alt).
 */
const ads: FlowAd[] = [
  {
    src: '/ads/skada.png',
    width: 320,
    height: 446,
    alt: 'Ad: We built our machine to report nights like this. A morning plan from 20 December 2026: three rounds, 9.02 USD, nothing done, and the log said ok, stamped Delivered nothing. The next day the machine was changed so a night that delivers nothing says so. Enhet Studio. Built so you can check.',
  },
  {
    src: '/ads/natter.png',
    width: 320,
    height: 369,
    alt: 'Ad: Most AI demos show the one run that worked. We show every night. A grid of 37 nights: 6 failed, 7 skipped, 1 delivered. All of them are on the record. Enhet Studio. Built so you can check.',
  },
  {
    src: '/ads/svar.png',
    width: 320,
    height: 412,
    alt: 'Ad: For anyone who has to answer for what their AI built. Every change, every night: the night, the gate, proof, your yes. Nothing is merged, released or installed until a person says yes. Enhet Studio. Built so you can check.',
  },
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
    ...(profile.linkedin ? [instagram || profile.email ? ', or on ' : ' Find me on ', { link: 'LinkedIn', href: profile.linkedin, em: true }] : []),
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
      ads={ads}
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
