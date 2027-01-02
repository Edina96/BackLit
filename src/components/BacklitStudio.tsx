'use client';

import { useEffect, useRef, useState } from 'react';
import Inspector from '@/components/inspector/Inspector';
import { createDefaultOptions, DEF, DEFAULT_LOGO, LABELS } from '@/lib/constants';
import { useCanvasLoop, type ColorSlide } from '@/hooks/useCanvasLoop';
import { paint } from '@/lib/engine/paint';
import './Studio.css';
import './studioHeader.css';
import './studioTheme.css';
import { readShared, shareUrl } from './share';
import PagePreview from './PagePreview';
import { SCENE_SOURCE } from '@/lib/export/sceneSource';
import type { InspectorTab, StudioAssets, StudioOptions, StyleName } from '@/lib/types';

const freshOptions = (style?: StyleName): StudioOptions => {
  const base = createDefaultOptions(false);
  return style ? { ...base, style, colors: [...DEF[style]] as StudioOptions['colors'] } : base;
};

function Thumb({ name }: { name: StyleName }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      const base = freshOptions(name);
      paint(ctx, 384, 216, 0.3, { ...base, density: 0.7, seed: 7, text: { ...base.text, value: '' } });
    });
    watcher.observe(canvas);
    return () => watcher.disconnect();
  }, [name]);
  return <canvas ref={ref} width={384} height={216} />;
}

interface BacklitStudioProps {
  initialStyle?: StyleName;
  onBack?: () => void;
}

export default function BacklitStudio({ initialStyle, onBack }: BacklitStudioProps) {
  // Tells the home page to open at the scene cards, whichever way the visitor leaves
  useEffect(() => {
    sessionStorage.setItem('backlit:toScenes', '1');
  }, []);
  const goBack = () => {
    // leave the design out of the home page address
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    if (onBack) onBack();
    else window.location.assign('/');
  };

  // a shared or refreshed link carries the design in the address
  const [shared] = useState(() => readShared(freshOptions(initialStyle)));
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');
  const [libOpen, setLibOpen] = useState(false);
  const [inspWidth, setInspWidth] = useState(344);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [options, setOptions] = useState<StudioOptions>(() => shared.options);
  const [assets, setAssets] = useState<StudioAssets>({
    logoImg: null,
    logoState: DEFAULT_LOGO,
    fonts: {},
  });
  const [sizeValue, setSizeValue] = useState(shared.sizeValue);
  const [customWidth, setCustomWidth] = useState(shared.customWidth);
  const [customHeight, setCustomHeight] = useState(shared.customHeight);
  const [activeTab, setActiveTab] = useState<InspectorTab>('style');
  const [error, setError] = useState<string | null>(null);

  const ptrRef = useRef<[number, number] | null>(null);

  const slideRef = useRef<ColorSlide | null>(null);

  const tRef = useCanvasLoop({
    canvasRef,
    options,
    assets,
    playing: !options.still,
    onError: setError,
    ptrRef,
    slideRef,
  });

  // Freezing keeps the frame that is on screen; unfreezing carries on from it
  const changeOptions = (patch: Partial<StudioOptions>) => {
    const t = tRef.current;
    // a palette changes several colors at once; editing one swatch doesn't slide
    if (patch.colors && patch.colors.filter((c, i) => c !== options.colors[i]).length > 1) {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) slideRef.current = { from: options.colors };
    }
    setOptions((p) => {
      const next = { ...p, ...patch };
      if (patch.still === undefined || patch.still === p.still) return next;
      // how far the motion has moved the picture away from the frame offset
      const moved = p.mode === 'reverse' ? 1 - t : p.mode === 'breathe' ? Math.sin(t * 6.2832) * p.amount * 0.2 : t;
      const at = (((p.at + (patch.still ? moved : -moved)) % 1) + 1) % 1;
      return { ...next, at };
    });
  };

  // Keep the address up to date, so refreshing or bookmarking keeps the design
  const link = () => shareUrl({ options, sizeValue, customWidth, customHeight });
  useEffect(() => {
    const timer = setTimeout(() => window.history.replaceState(window.history.state, '', link()), 400);
    return () => clearTimeout(timer);
  });

  const copyLink = async () => {
    const url = link();
    window.history.replaceState(window.history.state, '', url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy. Copy the address from the address bar instead.');
    }
  };

  // Undo: remember the design each time it settles (dragging a slider counts as one step)
  const past = useRef<StudioOptions[]>([]);
  const saved = useRef(options);
  const [steps, setSteps] = useState(0);
  const designKey = (o: StudioOptions) => JSON.stringify({ ...o, ptr: null });
  const currentKey = designKey(options);
  const changed = currentKey !== designKey(saved.current);

  useEffect(() => {
    if (currentKey === designKey(saved.current)) return;
    const timer = setTimeout(() => {
      past.current = [...past.current.slice(-49), saved.current];
      saved.current = options;
      setSteps(past.current.length);
    }, 500);
    return () => clearTimeout(timer);
  }, [currentKey]);

  const undo = () => {
    // a change that hasn't been stored yet goes back to the last stored design
    const previous = changed ? saved.current : past.current.pop();
    if (!previous) return;
    saved.current = previous;
    setSteps(past.current.length);
    setOptions(previous);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return;
      // text boxes keep their own undo
      if ((e.target as HTMLElement).closest('textarea, input[type="text"], input[type="search"]')) return;
      e.preventDefault();
      undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Shader scenes need WebGL; say so instead of showing an empty preview
  const [hasWebgl] = useState(() => !!document.createElement('canvas').getContext('webgl'));
  const notice =
    !hasWebgl && SCENE_SOURCE[options.style]?.includes('shade(')
      ? 'This scene needs WebGL, which is off or unsupported in this browser. Try another scene or browser.'
      : error;

  // Fit canvas to the stage wrapper whenever size or viewport changes
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const wrap = canvas?.closest('.stage-wrap') as HTMLElement | null;
      if (!canvas || !wrap) return;
      const [W, H] =
        sizeValue === 'custom'
          ? [Math.max(200, customWidth || 1200), Math.max(200, customHeight || 630)]
          : sizeValue.split('x').map(Number);
      const maxW = Math.max(240, wrap.clientWidth - 48);
      const maxH = Math.max(180, Math.min(wrap.clientHeight - 48, window.innerHeight * 0.68));
      const scale = Math.min(maxW / W, maxH / H);
      const cw = Math.round(W * scale);
      const ch = Math.round(H * scale);
      const k = Math.min(W / cw, window.devicePixelRatio || 1);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      canvas.width = Math.round(cw * k);
      canvas.height = Math.round(ch * k);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [sizeValue, customWidth, customHeight, libOpen, inspWidth]);

  const selectStyle = (name: StyleName) => {
    setOptions((prev) => ({
      ...prev,
      style: name,
      colors: [...DEF[name]],
    }));
  };

  return (
    <div className="app">
      <header>
        <div className="brand">
          <button type="button" className="back-btn" onClick={goBack} aria-label="Back to all scenes" title="Back to all scenes">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <nav className="path" aria-label="Breadcrumb">
            <button type="button" aria-expanded={libOpen} onClick={() => setLibOpen((open) => !open)}>
              All Styles
            </button>
            <span aria-hidden="true">/</span>
            <strong aria-current="page">{LABELS[options.style] ?? options.style}</strong>
          </nav>
        </div>
        <div className="top-actions">
          <div className="tool-group" role="group" aria-label="Preview tools">
            {[
              { label: 'Undo', hint: 'Undo (⌘Z or Ctrl+Z)', icon: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', run: undo, off: !steps && !changed },
              {
                label: 'Shuffle',
                hint: 'Shuffle the layout',
                icon: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
                run: () => setOptions((p) => ({ ...p, seed: 1 + Math.floor(Math.random() * 1e6) })),
              },
              {
                label: 'Reset',
                hint: 'Reset to the style defaults',
                icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
                run: () => setOptions((p) => freshOptions(p.style)),
              },
            ].map((tool, i) => (
              <button key={i} type="button" title={tool.hint} onClick={tool.run} disabled={tool.off}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={tool.icon} />
                </svg>
                <span className="tool-name">{tool.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary share-btn" onClick={copyLink}>
            {copied ? 'Link copied' : 'Share'}
          </button>
        </div>
      </header>

      <div
        className={`workspace${libOpen ? '' : ' lib-collapsed'}`}
        id="workspace"
        style={{ '--insp-w': `${inspWidth}px` } as React.CSSProperties}
      >
        <div className="dock">
          <div className="dock-head">
            <div className="dock-head-left">
              <span>Styles</span>
              <span id="style-count">{Object.keys(DEF).length} Presets</span>
            </div>
            <button id="collapse-lib" type="button" onClick={() => setLibOpen(false)}>
              Hide
            </button>
          </div>
          <input
            id="find"
            type="search"
            placeholder="Search styles"
            aria-label="Search styles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="styles">
            {(Object.keys(DEF) as StyleName[]).map((name) => (
              <button
                key={name}
                type="button"
                hidden={!(LABELS[name] ?? name).toLowerCase().includes(query.trim().toLowerCase())}
                aria-pressed={options.style === name}
                onClick={() => selectStyle(name)}
              >
                <Thumb name={name} />
                <span className="style-name">{LABELS[name] ?? name}</span>
              </button>
            ))}
          </div>
        </div>

        <section className="stage-col" aria-label="Live preview">
          <div className="stage-wrap">
            <div className="stage-frame">
              <canvas
                ref={canvasRef}
                id="view"
                aria-label="Background preview"
                onPointerMove={(e) => {
                  const b = e.currentTarget.getBoundingClientRect();
                  ptrRef.current = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
                }}
                onPointerLeave={() => (ptrRef.current = null)}
              />
              <PagePreview />
            </div>
            <div className="ratios" aria-label="Canvas shape">
              {['1920x1080', '1080x1080', '1080x1920', '1584x396'].map((s, i) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sizeValue === s}
                  onClick={() => setSizeValue(s)}
                >
                  {['16:9', '1:1', '9:16', '4:1'][i]}
                </button>
              ))}
              <span className="size-readout">
                {sizeValue === 'custom'
                  ? `${Math.max(200, customWidth || 1200)} × ${Math.max(200, customHeight || 630)}`
                  : sizeValue.replace('x', ' × ')}
                <small> px</small>
              </span>
            </div>
            {notice && (
              <div className="stage-hud" role="alert" style={{ color: 'salmon' }}>
                {notice}
              </div>
            )}
          </div>
        </section>

        <div className="insp-slot">
          <div
            className="insp-resizer"
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              setInspWidth(Math.min(560, Math.max(280, window.innerWidth - e.clientX)));
              window.dispatchEvent(new Event('resize'));
            }}
          />
          <Inspector
            activeTab={activeTab}
            onTabChange={setActiveTab}
            options={options}
            assets={assets}
            onOptionsChange={changeOptions}
            onTextChange={(patch) => setOptions((p) => ({ ...p, text: { ...p.text, ...patch } }))}
            onAssetsChange={setAssets}
            sizeValue={sizeValue}
            customWidth={customWidth}
            customHeight={customHeight}
            onSizeChange={setSizeValue}
            onCustomWidthChange={setCustomWidth}
            onCustomHeightChange={setCustomHeight}
            currentTimeRef={tRef}
          />
        </div>
      </div>
    </div>
  );
}