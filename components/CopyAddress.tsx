'use client';

import { useState } from 'react';

/** The address in full, and a button that copies it. */
export function CopyAddress({ email }: { email: string }) {
  const [said, say] = useState('');
  return (
    <>
      {/* One line at any length: 183 is what fills the page's width at this face, divided by the letters. */}
      <a className="mail" id="mail" href={`mailto:${email}`} style={{ fontSize: `min(${(183 / email.length).toFixed(2)}vw, 80px)` }}>
        {email}
      </a>
      <button
        type="button"
        className="btn"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            say('Copied');
          } catch {
            window.getSelection()?.selectAllChildren(document.getElementById('mail')!);
            say('Selected, now copy it');
          }
        }}
      >
        Copy address
      </button>
      <span className="said" role="status">
        {said}
      </span>
    </>
  );
}
