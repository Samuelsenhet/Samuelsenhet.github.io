import type { Metadata } from 'next';
import { posts, type Post } from '@/content/writing';
import { month, postOpening } from '@/lib/post';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';
import { PageLink } from '@/components/Turn';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Notes on how the work is actually built.',
};

const from = (p: Post) => month(p.date) + (p.project ? `, from ${p.project}` : '');

/** The newest text as a sheet with its first lines showing; the others under it, a line each. */
export default function Writing() {
  const [newest, ...older] = posts;
  return (
    <Move page="writing" className="page">
      <div className="in">
        <h1 className="h" tabIndex={-1}>
          Writing
        </h1>
        <p className="lead">
          Notes on how the work is actually built. Fewer than I would like, and only about things I have measured.
        </p>
        {newest ? (
          <PageLink className="paper" href={`/writing/${newest.slug}/`} data-opens={`/writing/${newest.slug}/`}>
            <h2>{newest.title}</h2>
            <p className="lead">{newest.standfirst}</p>
            <p className="when">{from(newest)}</p>
            <div className="peek md" aria-hidden dangerouslySetInnerHTML={{ __html: postOpening(newest.slug) }} />
          </PageLink>
        ) : (
          <p className="lead">Nothing here yet.</p>
        )}
        {older.length > 0 && (
          <ul className="rows">
            {older.map((p) => (
              <li key={p.slug}>
                <PageLink href={`/writing/${p.slug}/`} data-opens={`/writing/${p.slug}/`}>
                  {p.title}
                  <small>{from(p)}</small>
                </PageLink>
              </li>
            ))}
          </ul>
        )}
        <Footer />
      </div>
    </Move>
  );
}
