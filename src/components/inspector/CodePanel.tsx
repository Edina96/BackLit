'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { downloadBlob } from '@/lib/export/download';
import { generateCode, HTML_EMBED, injectAssets, REACT_USAGE } from '@/lib/export/codegen';
import type { StudioAssets, StudioOptions } from '@/lib/types';

// Runs the snippet in a sandboxed frame, the same way the downloaded .js file does.
const previewDoc = (src: string) => {
  const safeJson = JSON.stringify(src).replace(/</g, '\\u003c');

  return `<!doctype html><html><body style="margin:0;background:#000;overflow:hidden">
<canvas id="bg" style="position:fixed;inset:0;width:100%;height:100%"></canvas>
<pre id="err" style="position:fixed;inset:8px;margin:0;color:salmon;white-space:pre-wrap;font:12px monospace"></pre>
<script type="application/json" id="src-data">${safeJson}</script>
<script>
const errEl = document.getElementById('err');
const showErr = (err) => {
  errEl.textContent = err && err.stack ? String(err) + '\\n' + err.stack : String(err);
};
window.addEventListener('error', (e) => {
  showErr(e.error || e.message || 'Script error');
});
// Browsers hide the details of errors thrown later (animation frames, resizes) in a sandbox,
// so catch them where they happen.
const guard = (fn) => (...args) => {
  try { return fn(...args); } catch (err) { showErr(err); }
};
const raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = (fn) => raf(guard(fn));
const RO = window.ResizeObserver;
if (RO) window.ResizeObserver = class extends RO { constructor(fn) { super(guard(fn)); } };
const listen = window.addEventListener.bind(window);
window.addEventListener = (type, fn, opts) => listen(type, typeof fn === 'function' ? guard(fn) : fn, opts);
try {
  const userCode = JSON.parse(document.getElementById('src-data').textContent || '');
  const runner = new Function(\`\${userCode}\\n;if (typeof start === 'function') start(document.getElementById('bg'));\`);
  runner();
} catch (err) {
  showErr(err);
}
</script></body></html>`;
};

interface CodePanelProps {
  options: StudioOptions;
  assets: StudioAssets;
}

export default function CodePanel({ options, assets }: CodePanelProps) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('');

  const [edited, setEdited] = useState(false);
  const [preview, setPreview] = useState<{ doc: string; run: number } | null>(null);

  // A different style means new code, so drop edits and close the running preview
  useEffect(() => {
    setEdited(false);
    setPreview(null);
  }, [options.style]);

  // The running code is drawn over the studio's main canvas
  const stage = preview ? document.querySelector<HTMLElement>('.stage-frame') : null;
  useEffect(() => {
    if (!stage) return;
    stage.style.position = 'relative';
    // Only one picture at a time: some browsers leave patches of the canvas showing through the frame
    const canvas = stage.querySelector('canvas');
    if (canvas) canvas.style.visibility = 'hidden';
    return () => {
      if (canvas) canvas.style.visibility = '';
    };
  }, [stage]);

  // Shuffle, Pause and Reset (top bar) return to the studio preview; Reset also restores the code
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const button = (e.target as HTMLElement).closest('.top-actions button');
      if (!button) return;
      setPreview(null);
      setStatus('');
      if (button.textContent?.trim() === 'Reset') setEdited(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Keep hand edits: only regenerate while the code is untouched
  useEffect(() => {
    if (!edited) setCode(generateCode(options, assets));
  }, [options, assets, edited]);

  const runCode = () => {
    setPreview((p) => ({ doc: previewDoc(injectAssets(code, options, assets)), run: (p?.run ?? 0) + 1 }));
    setStatus('');
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied.');
    } catch {
      setStatus('Copy failed. Select and copy manually.');
    }
  };

  const downloadJs = () => {
    const src = injectAssets(code, options, assets);
    const msg = downloadBlob(
      new Blob([`(() => {\n${src}\n\nstart(document.getElementById('bg'));\n})();\n`], {
        type: 'text/javascript',
      }),
      'backlit-bg.js',
    );
    setStatus(msg);
  };

  const downloadJsx = () => {
    const src = injectAssets(code, options, assets);
    const msg = downloadBlob(
      new Blob(
        [
          `'use client';\n\nimport { useEffect, useRef } from 'react';\n\n${src}\n\nexport default function Background() {\n  const ref = useRef(null);\n  useEffect(() => start(ref.current), []);\n  return <canvas ref={ref} style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: -1 }} />;\n}\n`,
        ],
        { type: 'text/plain' },
      ),
      'Background.jsx',
    );
    setStatus(msg);
  };

  return (
    <>
      <p className="note" style={{ marginTop: 0 }}>
        Edit the code, then run it to see your changes live.
      </p>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          marginTop: 6,
          marginBottom: 8,
        }}
      >
        <button
          className="btn btn-primary"
          type="button"
          onClick={runCode}
          aria-label="Run code"
          title="Run code"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 32,
            height: 32,
            padding: 0,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M4.2 3.1a.75.75 0 0 1 1.16-.63l7.2 4.9a.75.75 0 0 1 0 1.26l-7.2 4.9A.75.75 0 0 1 4.2 12.9V3.1Z" />
          </svg>
        </button>
      </div>
      <textarea
        id="code"
        spellCheck={false}
        wrap="off"
        aria-label="Background code"
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          setEdited(true);
        }}
      />
      {preview &&
        stage &&
        createPortal(
          <iframe
            key={preview.run}
            title="Code preview"
            sandbox="allow-scripts"
            srcDoc={preview.doc}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, transform: 'translateZ(0)' }}
          />,
          stage,
        )}
      {status && (
        <div className="status-box" role="status">
          {status}
        </div>
      )}
      <h2 className="group-title" style={{ marginTop: 20 }}>
        Use it on your site
      </h2>
      <button
        className="btn"
        type="button"
        style={{ width: '100%', marginBottom: 8 }}
        onClick={() => copy(injectAssets(code, options, assets))}
      >
        Copy code
      </button>
      <div className="row">
        <button className="btn" type="button" onClick={downloadJs}>
          Download .js
        </button>
        <button className="btn" type="button" onClick={() => copy(HTML_EMBED)}>
          Copy HTML embed
        </button>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" type="button" onClick={downloadJsx}>
          Download .jsx
        </button>
        <button className="btn" type="button" onClick={() => copy(REACT_USAGE)}>
          Copy React usage
        </button>
      </div>
    </>
  );
}