/**
 * Enhet Studio's three ads, as pictures of them on its own page (captured at 2x;
 * the text is in the alt). The second one counts the same nights as data/nights.json, and
 * `npm run check` stops if they disagree.
 */
export const ads: { src: string; alt: string; width: number; height: number }[] = [
  {
    src: '/ads/skada.webp',
    width: 320,
    height: 446,
    alt: 'Ad: We built our machine to report nights like this. A morning plan from 20 December 2026: three rounds, 9.02 USD, nothing done, and the log said ok, stamped Delivered nothing. The next day the machine was changed so a night that delivers nothing says so. Enhet Studio. Built so you can check.',
  },
  {
    src: '/ads/natter.webp',
    width: 320,
    height: 369,
    alt: 'Ad: Most AI demos show the one run that worked. We show every night. A grid of 38 nights: 7 failed, 7 skipped, 4 delivered. All of them are on the record. Enhet Studio. Built so you can check.',
  },
  {
    src: '/ads/svar.webp',
    width: 320,
    height: 412,
    alt: 'Ad: For anyone who has to answer for what their AI built. Every change, every night: the night, the gate, proof, your yes. Nothing is merged, released or installed until a person says yes. Enhet Studio. Built so you can check.',
  },
];
