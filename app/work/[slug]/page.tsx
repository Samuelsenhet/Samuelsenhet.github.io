import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { projects, projectBySlug } from '@/content/projects';
import { bookLooks } from '@/content/library';
import { share } from '@/lib/share';
import { AppIcon } from '@/components/AppIcon';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';
import { Tome } from '@/components/Tome';

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    openGraph: { ...share, title: project.name, description: project.summary },
  };
}

export async function generateViewport({ params }: { params: Promise<Params> }): Promise<Viewport> {
  return { themeColor: bookLooks[(await params).slug]?.color };
}

/** The project's book, open: its cover in the cloth's colour, then paper. */
export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const n = projects.length;
  const i = projects.indexOf(project);
  const { color, ink } = bookLooks[slug];

  const facts = [
    ...project.facts,
    ...(project.stack.length ? [{ term: 'Built with', value: project.stack.join(', ') }] : []),
    // Software says whether its source is open, and says it from one field, so
    // opening a project is a data edit rather than a copy edit.
    ...(project.isSoftware === false
      ? []
      : [
          project.repo
            ? { term: 'Source', value: project.repo.replace(/^https?:\/\/(www\.)?/, ''), href: project.repo }
            : { term: 'Source', value: 'Private' },
        ]),
  ];

  return (
    <Move page="project" className="page sheet">
      <article>
        <header className={project.name.length > 24 ? 'cover long' : 'cover'} style={{ background: color, color: ink }}>
          <div>
            <AppIcon slug={slug} />
            <h1 className="h" tabIndex={-1}>
              {project.name}
            </h1>
            <p>
              {project.statusLabel}
              {project.status === 'shipped' && `, version ${project.marker}`}
            </p>
          </div>
        </header>
        <div className="in">
          <p className="summary">{project.summary}</p>
          {project.link && (
            <a className="btn" href={project.link.href} target="_blank" rel="noreferrer">
              {project.link.label}
            </a>
          )}

          {project.shots && (
            /* A set, so they stay a row; they scroll sideways on a narrow screen. */
            <div className="shots" tabIndex={0} role="group" aria-label="Screenshots">
              {project.shots.map((shot) => (
                // A static export with images.unoptimized, and these are already WebP at the size they render.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={shot.src} src={shot.src} alt={shot.alt} width={880} height={1907} loading="lazy" />
              ))}
            </div>
          )}

          {/* On a wide screen the text has the phone, or else the facts, beside it. */}
          <div className={project.phone && !project.shots ? 'about-it phone' : 'about-it'}>
            {project.phone && !project.shots && (
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.phone.src} alt={project.phone.alt} width={695} height={1458} loading="lazy" />
                <figcaption>From Enhet Studio. The app itself is still being built.</figcaption>
              </figure>
            )}
            <div className="txt">
              {project.body.map((paragraph, k) => (
                <p key={k}>{paragraph}</p>
              ))}
            </div>

          <dl className="facts">
            {facts.map((f) => (
              <div key={f.term}>
                <dt>{f.term}</dt>
                <dd>
                  {'href' in f && f.href ? (
                    <a href={f.href} target="_blank" rel="noreferrer">
                      {f.value}
                    </a>
                  ) : (
                    f.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          </div>

          {n > 1 && (
            <nav className="pager" aria-label="More projects">
              {n > 2 && <Tome project={projects[(i - 1 + n) % n]} note="Previous" />}
              <Tome project={projects[(i + 1) % n]} note="Next" />
            </nav>
          )}
          <Footer />
        </div>
      </article>
    </Move>
  );
}
