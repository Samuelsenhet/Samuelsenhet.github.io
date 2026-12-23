import { apps } from '@/content/apps';

/** An app's face. Decoration next to its name by default; give `alt` where it stands alone. Nothing if the project is no app. */
export function AppIcon({ slug, alt = '' }: { slug: string; alt?: string }) {
  const app = apps.find((a) => a.slug === slug);
  if (!app) return null;
  return (
    <span className={app.white ? 'app-icon white' : 'app-icon'} aria-hidden={!alt || undefined} style={app.icon ? undefined : { background: app.tile }}>
      {app.icon ? (
        // A static export with images.unoptimized: next/image would add nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={app.icon} alt={alt} width={128} height={128} />
      ) : (
        <span role={alt ? 'img' : undefined} aria-label={alt || undefined}>
          {app.letter}
        </span>
      )}
    </span>
  );
}
