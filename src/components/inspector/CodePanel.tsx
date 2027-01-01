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
  const [target, setTarget] = useState<'html' | 'react'>('html');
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

  // Changing a control in another tab wins: close the running code and rebuild it from the settings
  useEffect(() => {
    setPreview(null);
    setEdited(false);
  }, [options, assets]);

  // Keep hand edits: only regenerate while the code is untouched
  useEffect(() => {
      if (!edited) {
        try {
          setCode(generateCode(options, assets));
        } catch (err) {
          setCode(`// ${err instanceof Error ? err.message : 'Code could not be generated.'}`);
        }
      }
  }, [options, assets, edited]);

  const runCode = () => {
    setPreview((p) => ({ doc: previewDoc(injectAssets(code, options, assets)), run: (p?.run ?? 0) + 1 }));
    setStatus('');
  };

  const copy = async (text: string, label = 'Copied.') => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(label);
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

  const isHtml = target === 'html';
  const snippet = isHtml ? HTML_EMBED : REACT_USAGE;
  const file = isHtml ? 'backlit-bg.js' : 'Background.jsx';

  return (
    <>
      <div>
        <p className="note" style={{ margin: '2px 0 0' }}>
          Edit the code, then run it to see your changes live.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8, marginBottom: 8 }}>
        <button
          className="btn btn-primary"
          type="button"
          onClick={runCode}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            lineHeight: 1,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M4.5 3.2a.75.75 0 0 1 1.15-.64l6.8 4.8a.75.75 0 0 1 0 1.28l-6.8 4.8A.75.75 0 0 1 4.5 12.8V3.2Z" />
          </svg>
          <span>Run</span>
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

      <div
        style={{
          margin: '20px 0 10px',
          paddingTop: 16,
          borderTop: '1px solid var(--line)',
        }}
      >
        <strong style={{ display: 'block', marginBottom: 10 }}>Use it on your site</strong>

        <div
          className="tabs"
          role="group"
          aria-label="Type of website"
          style={{ margin: '0 0 10px', gridTemplateColumns: '1fr 1fr' }}
        >
          {(['html', 'react'] as const).map((value) => (
            <button key={value} type="button" aria-selected={target === value} onClick={() => setTarget(value)}>
              {value === 'html' ? 'HTML' : 'React'}
            </button>
          ))}
        </div>

        <pre
          style={{
            margin: 0,
            padding: 14,
            border: '1px solid var(--line)',
            borderRadius: 14,
            background: 'var(--field)',
            font: '11.5px/1.7 ui-monospace, Menlo, monospace',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
          {snippet}
        </pre>

        <p className="note" style={{ margin: '10px 0' }}>
          Download <strong>{file}</strong> and place it next to your page, then paste the snippet above.
        </p>

        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-primary" type="button" onClick={isHtml ? downloadJs : downloadJsx}>
            Download {file}
          </button>
          <button className="btn" type="button" onClick={() => copy(snippet, 'Snippet copied.')}>
            Copy snippet
          </button>
        </div>
      </div>

      {status && (
        <div className="status-box" role="status">
          {status}
        </div>
      )}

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
    </>
  );
}
