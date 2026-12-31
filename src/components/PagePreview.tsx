'use client';

import { useState } from 'react';
import './pagePreview.css';

// A mock web page laid over the preview, to check that text stays readable.
// It is only for looking: it isn't part of exports or downloaded images.
export default function PagePreview() {
  const [shown, setShown] = useState(false);

  return (
    <>
      {shown && (
        <div className="mock" aria-hidden="true">
          <div className="mock-nav">
            <b>Your brand</b>
            <span>Home&emsp;Work&emsp;Contact</span>
          </div>
          <div className="mock-hero">
            <div className="mock-title">Your headline goes here</div>
            <div className="mock-text">A short line that explains what you do.</div>
            <div className="mock-buttons">
              <span>Get started</span>
              <span>Learn more</span>
            </div>
          </div>
        </div>
      )}
      <button type="button" className="mock-toggle" aria-pressed={shown} onClick={() => setShown((s) => !s)}>
        {shown ? 'Hide page' : 'Preview on page'}
      </button>
    </>
  );
}
