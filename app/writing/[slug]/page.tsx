import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import { posts, postBySlug } from '@/content/writing';
import { aroundQuote, month, postHtml } from '@/lib/post';
import { share } from '@/lib/share';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';
import { PageLink } from '@/components/Turn';

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.standfirst,
    openGraph: { ...share, type: 'article', title: post.title, description: post.standfirst },
  };
}

export const viewport: Viewport = { themeColor: '#ffffff' };

export default async function Post({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) notFound();

  const { rule } = post;
  const [before, after] = rule ? aroundQuote(slug) : [postHtml(slug), ''];
  const project = projects.find((p) => p.name === post.project);

  return (
    <Move page="article" className="page sheet">
      <article className="in art">
        <h1 className="h" tabIndex={-1}>
          {post.title}
        </h1>
        <p className="when">
          {month(post.date)}
          {post.project && <>, from {project ? <PageLink href={`/work/${project.slug}/`}>{project.name}</PageLink> : post.project}</>}
        </p>
        <p className="lead">{post.standfirst}</p>
        {post.note && <p className="note">{post.note}</p>}
        <div className="md" dangerouslySetInnerHTML={{ __html: before }} />
        {rule && (
          <figure className="rule">
            <p className="cap">
              {rule.steps.map((step) => (
                <span key={step}>{step} </span>
              ))}
            </p>
            <p className="kept">
              {/* Written letter by letter, so it is said once, whole. */}
              <span className="sr-only">{rule.reference}</span>
              <code aria-hidden>{rule.reference}</code>
              <q lang="sv">{rule.verse}</q>
            </p>
            <p className="struck">
              <q lang="sv">{rule.verse}</q>
            </p>
            <figcaption>{rule.note}</figcaption>
            {/* Shown by Move once there is something to play. */}
            <button type="button" className="btn" hidden>
              Play again
            </button>
          </figure>
        )}
        {after && <div className="md" dangerouslySetInnerHTML={{ __html: after }} />}
        <Footer />
      </article>
    </Move>
  );
}
