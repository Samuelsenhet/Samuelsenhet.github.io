'use client';

import { usePathname } from 'next/navigation';
import { PageLink } from './Turn';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About' },
  { href: '/work/', label: 'Projects' },
  { href: '/writing/', label: 'Writing' },
  { href: '/contact/', label: 'Contact' },
];

/** The menu at the bottom of every page but home, which has its own (flow/Flow.tsx). */
export function Nav() {
  const path = usePathname();
  if (path === '/') return null;
  return (
    <nav className={path === '/work/' ? 'nav dark' : 'nav'} aria-label="Pages">
      {links.map((l) => (
        // Projects stays current while reading one of them.
        <PageLink key={l.href} href={l.href} aria-current={l.href !== '/' && path.startsWith(l.href) ? 'page' : undefined}>
          {l.label}
        </PageLink>
      ))}
    </nav>
  );
}
