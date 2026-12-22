import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import { CopyAddress } from '@/components/CopyAddress';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Reach Samuel by email or on GitHub.`,
};

/** Only channels that actually exist get a row. */
const ways = (
  [
    ['GitHub', profile.github],
    ['LinkedIn', profile.linkedin],
    ['Instagram', profile.instagram],
  ] as [string, string | null][]
).flatMap(([label, href]) => (href ? [{ label, href, value: href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') }] : []));

export default function Contact() {
  return (
    <Move page="contact" className="page">
      <div className="in">
        <h1 className="big" tabIndex={-1}>
          Write to me about building something, about the work here, or about collaborating.
        </h1>
        {profile.email && <CopyAddress email={profile.email} />}
        <ul className="ways">
          {ways.map((w) => (
            <li key={w.label}>
              <a href={w.href} target="_blank" rel="noreferrer">
                <small>{w.label}</small> <span>{w.value}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="lead">Opening an issue or a discussion on GitHub reaches me just as well as a message does.</p>
        <Footer />
      </div>
    </Move>
  );
}
