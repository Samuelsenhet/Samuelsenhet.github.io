'use client';

import { useLayoutEffect, useRef } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { PageLink } from '@/components/Turn';
import { apps } from '@/content/apps';
import { nightCounts, story, type Night } from '@/lib/flow';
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
};
export type FlowAd = { src: string; alt: string; width: number; height: number };

type Props = {
  handle: string;
  statement: string;
  /** About me, with the apps standing between the two halves. */
  about: { before: React.ReactNode; after: string };
  hi: React.ReactNode;
  more: { label: string; href: string }[];
  enhet: { url: string; live: boolean; still: string };
  nights: Night[];
  ads: FlowAd[];
  books: FlowBook[];
};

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
export function Flow({ handle, statement, about, hi, more, enhet, nights, ads, books }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const counts = nightCounts(nights);
  const length = story({ books: books.length, nights: nights.length, merged: counts.merged, ads: ads.length, adsInRow: false }).length;

  // A layout effect, so a visit from another page pins the stage before it paints.
  useLayoutEffect(() => playStory(root.current!, { nights, tall: books.map((b) => b.tall) }), [nights, books]);

  return (
    <div ref={root} className={s.root}>
      <div className={s.stage}>
        <section className={`${s.layer} ${s.hero}`} aria-label="Home">
          <div className={s.heroText}>
            <p className={s.mono}>{handle}</p>
            <h1 className={s.statement}>{statement}</h1>
          </div>
          <div className={s.laptop}>
            <div className={s.tilt}>
              <div className={s.lid}>
                <div className={s.screen}>
                  {enhet.live ? (
                    <iframe src={enhet.url} title="Enhet Studio" loading="lazy" tabIndex={-1} inert />
                  ) : (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={enhet.still} alt="Enhet Studio, the label I run: its home page" width={1280} height={800} />
                      {apps.map((a) => a.on && <i key={a.slug} className={s.hole} style={{ left: `${a.on[0] * 100}%`, top: `${a.on[1] * 100}%` }} />)}
                    </>
                  )}
                </div>
              </div>
              <div className={s.base} />
            </div>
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
                    Nights in the log. <span className={s.failed}>{counts.failed} failed</span>.{' '}
                    <span className={s.skipped}>{counts.skipped} skipped</span>. Every one is in the log.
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
              <img key={ad.src} src={ad.src} alt={ad.alt} width={ad.width} height={ad.height} />
            ))}
          </section>
          <section className={`${s.layer} ${s.shelf}`} aria-label="Things I've built" data-away="">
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
        <span className={s.where}>01 · home</span>
        <button type="button" data-next aria-label="Next part">
          ›
        </button>
      </nav>
    </div>
  );
}
