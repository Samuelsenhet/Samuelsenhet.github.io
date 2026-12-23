import { ads } from '@/content/ads';
import { projects, projectBySlug } from '@/content/projects';
import { profile } from '@/content/profile';
import { bookLooks } from '@/content/library';
import { readNights } from '@/lib/flow';
import { Flow } from '@/components/flow/Flow';
import flow from '@/components/flow/flow.module.css';
import nightsFile from '@/data/nights.json';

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
      title={
        <>
          I&apos;m <em>{profile.name}</em>. I build software products end to end, mostly alone.
        </>
      }
      live={projectBySlug('maak')!.link!.href}
      about={{
        before: (
          <>
            I&apos;m a builder in <em>{profile.location}</em> who takes a product the whole way: the interface, the database, the release, the store listing, and the words. I build apps on my own
          </>
        ),
        after: 'and I run a circle where men talk.',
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
      enhet={{ ...profile.enhetStudio, still: '/enhet-studio.webp' }}
      nights={readNights(nightsFile.rutor)}
      till={nightsFile.till}
      ads={ads}
      books={projects.map(({ slug, name, statusLabel, summary, link, phone, isSoftware }) => {
        const { color, ink, height } = bookLooks[slug];
        // The tallest spine is 228. A flat book stands up here, and has no height of its own to go by.
        return { slug, name, statusLabel, summary, link, phone: phone?.src, ring: isSoftware === false, color, ink, tall: height > 40 ? height / 228 : 0.8 };
      })}
    />
  );
}
