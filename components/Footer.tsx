import { profile } from '@/content/profile';

/** The end of every page but home. */
export function Footer() {
  return (
    <footer className="foot">
      <a href={profile.github} rel="me noreferrer" target="_blank">
        github.com/{profile.handle}
      </a>
      <a href={`${profile.github}/Samuelsenhet.github.io`} target="_blank" rel="noreferrer">
        Source of this site
      </a>
    </footer>
  );
}
