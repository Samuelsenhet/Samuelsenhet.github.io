'use client';

import { useEffect, useRef, useState } from 'react';
import { apps } from '@/content/apps';
import s from './flow.module.css';

/**
 * The computer, with the film about one night at Enhet Studio on its screen
 * (D-008). When the scroll has gone into the screen the film gives way to Enhet
 * Studio's own page, which the apps then lift off. The film plays without sound while it can be seen, and stands still for
 * someone who asked for less motion, or paused it.
 *
 * The buttons lie beside the computer, not in it, so that they do not lean and
 * grow with it; stage.ts puts them in the film's corner.
 */
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);

  // A browser may say no, to save power for one. Then the picture stands and the button says play.
  const play = () => void video.current?.play().catch(() => {});
  /** With sound it is heard once, then goes round in silence again. */
  const hear = (on: boolean) => {
    const v = video.current!;
    v.muted = !on;
    v.loop = !on;
  };

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const calm = () => {
      if (!still.matches) return;
      paused.current = true;
      video.current?.pause();
    };
    calm();
    still.addEventListener('change', calm);
    // The film goes by its buttons: it never plays where it cannot be stopped.
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) video.current?.pause();
      else if (!paused.current) play();
    });
    seen.observe(controls.current!);
    return () => {
      seen.disconnect();
      still.removeEventListener('change', calm);
    };
  }, []);

  return (
    <>
      <div className={s.laptop}>
        <div className={s.tilt}>
          <div className={s.lid}>
            <div className={s.screen}>
              <video
                ref={video}
                poster="/film/one-night.webp"
                width={1920}
                height={1080}
                preload="none"
                muted
                loop
                playsInline
                aria-label="A film about one night at Enhet Studio, the label I run. It says: Everyone builds fast with AI. Nothing through without proof. We show every night. We build so you can check."
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onVolumeChange={(e) => setSound(!e.currentTarget.muted)}
                onEnded={() => {
                  hear(false);
                  play();
                }}
              >
                <source src="/film/one-night-small.mp4" type="video/mp4" media="(max-width: 700px)" />
                <source src="/film/one-night.mp4" type="video/mp4" />
              </video>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={s.page} src="/enhet-studio.webp" alt="Enhet Studio's home page, with a phone that holds the apps" width={2560} height={1440} />
              {apps.map(({ slug, on: [x, y, w] }) => (
                <i key={slug} className={s.hole} data-small={w < 0.03 || undefined} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%` }} />
              ))}
            </div>
          </div>
          <div className={s.base} />
        </div>
      </div>
      <div ref={controls} className={s.controls}>
        <button
          type="button"
          aria-label={playing ? 'Pause the film' : 'Play the film'}
          onClick={() => {
            paused.current = playing;
            if (playing) video.current!.pause();
            else play();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            {playing ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5.5v13l10-6.5z" fill="currentColor" />}
          </svg>
        </button>
        <button
          type="button"
          aria-label={sound ? 'Turn the sound off' : 'Play the film with sound'}
          onClick={() => {
            hear(!sound);
            if (sound) return;
            video.current!.currentTime = 0;
            paused.current = false;
            play();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M4 10v4h3.5l4.5 4V6l-4.5 4z" fill="currentColor" />
            {sound ? <path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" /> : <path d="M16 10l4 4M20 10l-4 4" />}
          </svg>
        </button>
      </div>
    </>
  );
}
