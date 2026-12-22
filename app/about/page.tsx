import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import { AppIcon } from '@/components/AppIcon';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';
import { PageLink } from '@/components/Turn';

export const metadata: Metadata = {
  title: 'About',
  description: 'Samuel builds software products end to end, from Sweden.',
};

/** One sentence, a line for each job, so the icon has something to roll down. */
const jobs = [
  'I design the interface,',
  'write the app,',
  'model the database and its access rules,',
  'run the migrations,',
  'ship the builds,',
  'write the store listing in two languages,',
  'and answer for it at review.',
];

const answers = [
  { slug: 'maak', text: 'An app that puts self-knowledge ahead of a feed, and shows you in plain language everything it knows about you.' },
  {
    slug: 'bibelrosten',
    text: 'A voice that refuses to paraphrase scripture, because being confidently wrong about it would be worse than saying nothing.',
  },
  { slug: 'crava', text: 'A marketplace that stops making buyers do the searching.' },
];

const DOTS = 18;
const onRing = (i: number, f: (a: number) => number) => `${(50 + 47.5 * f((i / DOTS) * Math.PI * 2 - Math.PI / 2)).toFixed(3)}%`;

export default function About() {
  return (
    <Move page="about" className="page">
      <article className="in">
        <h1 className="big" tabIndex={-1}>
          I am Samuel. I build software products in {profile.location}, usually on my own, and I take them the whole way
          rather than stopping at a prototype.
        </h1>

        <section className="way">
          <p className="para">In practice that means doing every job.</p>
          <div className="jobs">
            <span className="rail" aria-hidden>
              <b />
            </span>
            <ol>
              {jobs.map((j) => (
                <li key={j}>{j}</li>
              ))}
            </ol>
            <span className="roll" aria-hidden>
              <AppIcon slug="maak" />
            </span>
          </div>
          <PageLink className="tag" href="/work/maak/">
            MÄÄK, live on the App Store
          </PageLink>
          <p className="para">It is slower than specialising, but it means nothing about a product is a mystery to me.</p>
        </section>

        <section className="ask">
          <h2 className="big">The work tends toward the same question: what does software owe the person using it.</h2>
          <ul className="three">
            {answers.map((a) => (
              <li key={a.slug}>
                <PageLink href={`/work/${a.slug}/`}>
                  <AppIcon slug={a.slug} />
                  <span>{a.text}</span>
                </PageLink>
              </li>
            ))}
          </ul>
        </section>

        <p className="para tools">
          My tools are mostly TypeScript, React and React Native, Expo, and Postgres by way of Supabase. I care much more
          about what a product does to someone than about which framework it was built with.
        </p>

        <section className="circle">
          {Array.from({ length: DOTS }, (_, i) => (
            <i key={i} style={{ left: onRing(i, Math.cos), top: onRing(i, Math.sin) }} aria-hidden />
          ))}
          <p>
            Not all of it is software. For three years I have run <PageLink href="/work/prata-oppet/">Prata Öppet</PageLink>,
            a circle where men talk to each other about what is actually going on.
          </p>
        </section>

        <p className="para">
          It is the oldest thing I do and the one that most directly answers the question above, which is probably not a
          coincidence.
        </p>
        <p className="para">
          Most of what I build is closed source today. That is a decision about timing, not a position on open source, and
          this website is public precisely because it should be.
        </p>
        <Footer />
      </article>
    </Move>
  );
}
