'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { Ring } from '@/components/Ring';
import { PageLink } from '@/components/Turn';
import { apps } from '@/content/apps';
import { profile } from '@/content/profile';
import { nightCounts, SECTIONS, story, type Night } from '@/lib/flow';
import { Film } from './Film';
import { playStory } from './stage';
import s from './flow.module.css';

export type FlowBook = {
  slug: string;
  name: string;
  statusLabel: string;
  summary: string;
  color: string;
  ink: string;
  /** Share of the tallest book's height. */
  tall: number;
  link: { label: string; href: string } | null;
  /** What stands beside the books while this one is open: a phone, or Prata Öppet's ring. */
  phone?: string;
  ring: boolean;
};
export type FlowAd = { src: string; alt: string; width: number; height: number };

type Props = {
  title: React.ReactNode;
  /** Where the app that is out can be had. */
  live: string;
  /** About me, with the apps standing between the two halves. */
  about: { before: React.ReactNode; after: string };
  hi: React.ReactNode;
  more: { label: string; href: string }[];
  nights: Night[];
  /** The last night counted, as YYYY-MM-DD. */
  till: string | null;
  ads: FlowAd[];
  books: FlowBook[];
};

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const no = (i: number) => String(i).padStart(2, '0');

/**
 * The home page as one story that the scroll plays (D-006,
 * docs/superpowers/specs/2026-12-22-gsap-world-design.md).
 *
 * This renders every word and picture as plain sections, one after the other,
 * and that is the page without JavaScript. `html.flow-js` (set before paint by
 * the layout's script, and here on a visit from another page) pins them to one
 * stage, and stage.ts moves them.
 */
export function Flow({ title, live, about, hi, more, nights, till, ads, books }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const list = useId();
  const counts = nightCounts(nights);
  const length = story({ books: books.length, nights: nights.length, merged: counts.merged, ads: ads.length, adsInRow: false }).length;

  // A layout effect, so a visit from another page pins the stage before it paints.
  useLayoutEffect(() => playStory(root.current!, { nights, tall: books.map((b) => b.tall) }), [nights, books]);

  return (
    <div ref={root} className={s.root}>
      <div className={s.stage}>
        <section className={`${s.layer} ${s.hero}`} aria-label="Home">
          <div className={s.heroText}>
            <h1 className={s.title}>{title}</h1>
            <p className={s.first}>
              <a href={live}>
                <AppIcon slug="maak" /> MÄÄK is in the App Store
              </a>
              <a href="#shelf" data-part={SECTIONS[4]}>
                See what I&apos;ve built
              </a>
            </p>
          </div>
          <Film />
        </section>

        <section className={`${s.layer} ${s.label}`} aria-label="Enhet Studio">
          <div className={s.pitch}>
            <h2>
              {/* Enhet Studio's mark, from its own page. */}
              <svg viewBox="6 5 23 23" aria-hidden>
                <path d="M9 21c-1-9 5-14 12-13 5 1 6 7 3 12-2 4-8 5-12 3-2-1-3-1-3-2z" fill="#0b0b0c" />
                <circle cx="17.5" cy="13.5" r="1.5" fill="#fbf9f4" />
                <circle cx="23" cy="13" r="1.5" fill="#fbf9f4" />
              </svg>
              Enhet Studio
            </h2>
            <p>
              Everyone builds <em>fast</em> with AI. We build so you can <em>check.</em>
            </p>
            <p>The label I run. It builds, owns and runs its own products, with a machine that works at night.</p>
            {profile.enhetStudio && (
              <a className={s.visit} href={profile.enhetStudio}>
                Visit Enhet Studio
              </a>
            )}
          </div>
          <div className={s.handset}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/phones/enhet-studio.webp" alt="Enhet Studio's phone, with the apps, the proof and the machine's nights on its home screen" width={1042} height={2187} />
            {apps.map(({ slug, on: [x, y, w] }) => (
              <i key={slug} className={s.hole} data-small={w < 0.1 || undefined} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%` }} />
            ))}
          </div>
        </section>

        <section className={`${s.layer} ${s.sentence} ${s.about}`} aria-label="About me">
          <p className={s.fill}>
            {about.before}{' '}
            {apps.map((a, i) => (
              <span key={a.slug} className={s.nw}>
                <span className={s.slot}>
                  <AppIcon slug={a.slug} alt={a.name} />
                </span>
                {i === apps.length - 1 && ','}
              </span>
            ))}{' '}
            {about.after}
          </p>
        </section>

        <div className={s.dark}>
          <section className={`${s.layer} ${s.night}`} aria-label="The machine">
            <div className={s.cells} aria-hidden>
              {nights.map((n, i) => (
                <div key={i} className={s.cell} data-k={n || 'ok'}>
                  <i />
                </div>
              ))}
            </div>
            <div className={s.head}>
              <p className={s.mono}>enhet studio · the machine works at night</p>
              <div className={s.count} aria-hidden>
                {counts.total}
              </div>
              {/* The number above counts up as you scroll; this one is only heard. */}
              {counts.total > 0 && <span className="sr-only">{counts.total}</span>}
              <p className={s.facts}>
                {/* The sentence is the wall's legend: each count wears its windows' look. */}
                {counts.total ? (
                  <>
                    nights in the log of the machine that builds while I sleep.{' '}
                    <span className={s.failed}>{counts.failed} failed</span>. <span className={s.skipped}>{counts.skipped} skipped</span>. None
                    of them are hidden.{till && ` Counted to ${day.format(new Date(till))}.`}
                  </>
                ) : (
                  'No nights in the log yet.'
                )}
              </p>
            </div>
          </section>
          {/* What the ground and the flood of light are drawn with. */}
          <div className={s.flood} aria-hidden />
          {counts.merged > 0 && (
            <div className={`${s.layer} ${s.peak}`}>
              <p>{counts.merged} delivered something that got merged.</p>
            </div>
          )}
          <section className={`${s.layer} ${s.ads}`} aria-label="Enhet Studio's ads">
            {ads.map((ad) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={ad.src} src={ad.src} alt={ad.alt} width={ad.width} height={ad.height} loading="lazy" />
            ))}
          </section>
          <section className={`${s.layer} ${s.shelf}`} aria-label="Things I've built" id="shelf" data-away="">
            <div className={s.lamp} aria-hidden />
            <div className={s.bulb} aria-hidden />
            {books.length ? (
              books.map((b, i) => (
                <div key={b.slug} className={b.name.length > 24 ? `${s.card} ${s.long}` : s.card}>
                  <p className={s.mono}>
                    {no(i + 1)} / {no(books.length)} · {b.statusLabel.toLowerCase()}
                  </p>
                  <h2>{b.name}</h2>
                  <p>{b.summary}</p>
                  <PageLink href={`/work/${b.slug}/`}>Read about it</PageLink>
                  {b.link && (
                    <a href={b.link.href}>
                      {b.link.label} <span aria-hidden>↗</span>
                    </a>
                  )}
                </div>
              ))
            ) : (
              <div className={s.card}>
                <h2>Nothing on the shelf yet</h2>
              </div>
            )}
            {/* The card says it in words; a project's own page has the picture's text. */}
            <div className={s.pics} aria-hidden>
              {books.map((b) => (
                <div key={b.slug} className={s.pic}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {b.phone && <img src={b.phone} alt="" width={695} height={1458} loading="lazy" />}
                  {b.ring && (
                    <div className={s.ring}>
                      <Ring />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className={`${s.mono} ${s.note}`} aria-hidden>
              a page from enhet studio, not the app
            </p>
            <div className={s.books} aria-hidden>
              {books.map((b) => (
                <div key={b.slug} className={s.slotted}>
                  <div className={s.book} data-opens={`/work/${b.slug}/`} style={{ background: b.color, color: b.ink }}>
                    <span className={s.spine}>{b.name}</span>
                    {apps.some((a) => a.slug === b.slug) && (
                      <span className={s.stamp} data-app={b.slug}>
                        <AppIcon slug={b.slug} />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {books.length > 0 && <p className={`${s.mono} ${s.hint}`}>pull a book out and throw it</p>}
          </section>
          <div className={s.floor} aria-hidden />
        </div>

        <div className={s.light}>
          <section className={`${s.layer} ${s.sentence}`} aria-label="Say hi">
            <div className={s.gather} aria-hidden>
              {apps.map((a) => (
                <b key={a.slug} />
              ))}
            </div>
            <p className={s.fill}>{hi}</p>
            <nav className={s.more} aria-label="More">
              {more.map((m) =>
                m.href.startsWith('/') ? (
                  <PageLink key={m.href} href={m.href}>
                    {m.label}
                  </PageLink>
                ) : (
                  <a key={m.href} href={m.href}>
                    {m.label}
                  </a>
                ),
              )}
            </nav>
          </section>
        </div>

        <div className={s.fly} aria-hidden>
          {apps.map((a) => (
            <div key={a.slug} className={s.flyer}>
              <AppIcon slug={a.slug} />
            </div>
          ))}
        </div>
      </div>

      {/* The page's height before the script has measured it, so a reload lands about where it was. */}
      <div className={s.scroll} aria-hidden style={{ height: `${(length + 1) * 100}lvh` }} />
      <div className={s.ruler} aria-hidden />

      <nav className={s.menu} aria-label="Parts of this page">
        <button type="button" data-prev aria-label="Previous part">
          ‹
        </button>
        <button type="button" className={s.now} popoverTarget={list}>
          <span className="sr-only">Menu, now at </span>
          <span className={s.where}>01 · home</span>
          <svg viewBox="0 0 10 6" aria-hidden>
            <path d="M1 5l4-4 4 4" />
          </svg>
        </button>
        <button type="button" data-next aria-label="Next part">
          ›
        </button>
        <div id={list} popover="auto" className={s.list}>
          <ol>
            {SECTIONS.map((name, i) => (
              <li key={name}>
                <button type="button" data-part={name}>
                  <span>{no(i + 1)}</span> {name}
                </button>
              </li>
            ))}
          </ol>
          <ul>
            {more.filter((m) => m.href.startsWith('/')).map((m) => (
              <li key={m.href}>
                <PageLink href={m.href}>{m.label}</PageLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  );
}
