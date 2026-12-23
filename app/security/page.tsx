import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Move } from '@/components/Move';

export const metadata: Metadata = {
  title: 'Security',
  description: 'What I check before a product ships, and what I plainly do not have.',
};

export default function Security() {
  return (
    <Move page="security" className="page">
      <div className="in">
        <h1 className="big" tabIndex={-1}>
          Nothing here is marked done until I can point to the code, the setting or the log that proves it.
        </h1>
        <p className="para">
          That is the rule I check every product against before it reaches anyone. Here is what that covers today, and what it
          plainly does not.
        </p>

        <section className="sec">
          <h2 className="title">What I check, before a product ships</h2>
          <ul className="checklist">
            <li>Who can read or change a piece of data, and whether that is actually enforced, not just assumed.</li>
            <li>What happens when someone asks me to delete their data, proven by deleting a test account, not by trusting a button exists.</li>
            <li>Secrets and keys never end up in the code, the browser, or a log.</li>
            <li>What a dependency, a login flow or a file upload could expose if it misbehaved.</li>
          </ul>
        </section>

        <section className="sec">
          <h2 className="title">What I don&rsquo;t have</h2>
          <ul className="checklist checklist-open">
            <li>No ISO 27001 or SOC 2 certification.</li>
            <li>No outside, independent security audit.</li>
            <li>No scheduled penetration test.</li>
          </ul>
          <p className="para">If one of those matters for your own review, ask me directly and I&rsquo;ll tell you plainly where things stand.</p>
        </section>

        <p className="para">
          Found a problem? Reach me the same way as everything else, on the <a href="/contact/">Contact</a> page.
        </p>
        <Footer />
      </div>
    </Move>
  );
}
