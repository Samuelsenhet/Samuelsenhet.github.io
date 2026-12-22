import type { Metadata, Viewport } from 'next';
import { projects } from '@/content/projects';
import { bookLooks, shortStatus } from '@/content/library';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';
import { RepoList } from '@/components/RepoList';
import { Tome } from '@/components/Tome';

export const metadata: Metadata = {
  title: 'Every project',
  description:
    'Seven things: one app in the App Store, a circle that has met for three years, and five apps in development.',
};

export const viewport: Viewport = { themeColor: '#0f1620' };

/** A book lying down is as long as it stands tall on the shelf; the pile is a little untidy. In percent. */
function lying(slug: string, i: number): React.CSSProperties {
  const { height } = bookLooks[slug];
  const shift = [2, 0, 1, 0, 4, 2, 5][i % 7];
  const length = height > 40 ? 84 + (height - 200) / 2 : [87, 91][i % 2];
  return { width: `${Math.min(length, 100 - shift)}%`, marginLeft: `${shift}%` };
}

/** Every project as a book in one pile, dark as the shelf on the home page. */
export default function Work() {
  return (
    <Move page="work" className="page dark">
      <div className="in">
        <h1 className="h" tabIndex={-1}>
          Every project
        </h1>
        <p className="lead">
          Seven things. One is in the App Store, one has been meeting for three years, and five are still being built. None
          of the code is open source yet, and none of it claims to be.
        </p>
        <ol className="pile">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Tome project={p} note={shortStatus(p.status)} style={lying(p.slug, i)} />
            </li>
          ))}
        </ol>
        <RepoList />
        <Footer />
      </div>
    </Move>
  );
}
