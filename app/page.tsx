import { projects } from '@/content/projects';
import { profile } from '@/content/profile';
import { bookLooks } from '@/content/library';
import { readNights } from '@/lib/flow';
import { Flow, type FlowAd } from '@/components/flow/Flow';
import flow from '@/components/flow/flow.module.css';
import nightsFile from '@/data/nights.json';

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
 * The home page as one story played by the scroll (D-006): the computer with
 * Enhet Studio on its screen, about me, the machine's nights, the shelf, say hi.
 */
export default function Home() {
  const { email, instagram, linkedin } = profile;
  const at = instagram && `@${strip(instagram).split('/').pop()}`;

  return (
    <Flow
      handle={`@${profile.handle.toLowerCase()} · ${profile.location.toLowerCase()}`}
      statement={profile.statement}
      about={{
        before: (
          <>
            Hi, I&apos;m <em>{profile.name}</em>, a builder in {profile.location} who takes a product the whole way: the
            interface, the database, the release, the store listing, and the words. I build apps on my own
          </>
        ),
        after: 'and I run a room where men talk.',
      }}
      hi={
        <>
          Want to build something <em>together?</em>
          {email && (
            <>
              {' '}
              Email me at{' '}
              <a className={flow.pill} href={`mailto:${email}`}>
                {email}
              </a>
            </>
          )}
          {at && (
            <>
              {email ? ' or say' : ' Say'} hi on Instagram,{' '}
              <em>
                <a href={instagram}>{at}</a>
              </em>
            </>
          )}
          {linkedin && (
            <>
              {at || email ? ', or on ' : ' Find me on '}
              <em>
                <a href={linkedin}>LinkedIn</a>
              </em>
            </>
          )}
          .
        </>
      }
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
      books={projects.map(({ slug, name, statusLabel, summary, link }) => {
        const { color, ink, height } = bookLooks[slug];
        // The tallest spine is 228. A flat book stands up here, and has no height of its own to go by.
        return { slug, name, statusLabel, summary, link, color, ink, tall: height > 40 ? height / 228 : 0.8 };
      })}
    />
  );
}
