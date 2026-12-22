import type { Project } from '@/content/projects';
import { bookLooks } from '@/content/library';
import { AppIcon } from './AppIcon';
import { PageLink } from './Turn';

/** A project as a book lying down. Pressed, it opens into the project's page. */
export function Tome({ project, note, style }: { project: Project; note: string; style?: React.CSSProperties }) {
  const path = `/work/${project.slug}/`;
  const { color, ink } = bookLooks[project.slug];
  return (
    <PageLink href={path} data-opens={path} className="tome" style={{ background: color, color: ink, ...style }}>
      <AppIcon slug={project.slug} />
      <b>{project.name}</b>
      <span>{note}</span>
    </PageLink>
  );
}
