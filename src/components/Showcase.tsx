import { useEffect, useRef, useState } from 'react';
import { createDefaultOptions, DEF, LABELS, PAL } from '../lib/constants';
import { paint } from '../lib/engine/paint';
import { STYLE_PRESETS, type StylePreset } from '../lib/presets';
import type { StudioOptions } from '../lib/types';
import { shareUrl } from './share';
import './pagePreview.css';
import './showcase.css';
import './showcaseControls.css';

const PICKS = ['SparkleWave', 'AzureFlow', 'Aurora', 'Stars', 'GlassOrb', 'NavyWave'];
const SLIDES = PICKS.map((name) => STYLE_PRESETS.find((p) => p.name === name)).filter(Boolean) as StylePreset[];
const SECONDS = 6;
const SLIDE_MS = 700;

type Palette = [string, string, string, string];
// The first swatch is the scene's own colors. The others are the studio's palettes,
// so its Preset Palette dropdown shows the same name.
const PALETTES: { name: string; colors: Palette | null }[] = [
  { name: 'Original', colors: null },
  ...['Sunset', 'Ocean'].filter((name) => PAL[name]).map((name) => ({ name, colors: [...PAL[name]] as Palette })),
];

const originalColors = (preset: StylePreset) => [...(DEF[preset.name] ?? preset.colors)] as Palette;

const optionsFor = (preset: StylePreset, colors: Palette | null): StudioOptions => ({
  ...createDefaultOptions(false),
  style: preset.name,
  colors: colors ?? originalColors(preset),
});

export default function Showcase({ onOpen }: { onOpen: (preset: StylePreset) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const preset = SLIDES[index];
  const label = LABELS[preset.name] ?? preset.name;
  const [showCue, setShowCue] = useState(true);
  const [choice, setChoice] = useState(0);
  const [picked, setPicked] = useState(false); // stops the slideshow once a color is chosen
  const startRef = useRef(0); // kept across color changes, so the motion doesn't jump
  const [paused, setPaused] = useState(false);
  // while set, new colors are sliding in over the old ones
  const slideRef = useRef<{ from: Palette; scene: string; start?: number } | null>(null);

  const pickColors = (i: number) => {
    if (i !== choice && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      slideRef.current = { from: PALETTES[choice].colors ?? originalColors(preset), scene: preset.name };
    }
    setChoice(i);
    setPicked(true);
  };

  // swipe left or right on the laptop to change scenes
  const swipeStart = useRef<[number, number] | null>(null);
  const swiped = useRef(false);
  const onSwipeStart = (e: React.PointerEvent) => {
    swipeStart.current = [e.clientX, e.clientY];
    swiped.current = false;
  };
  const onSwipeEnd = (e: React.PointerEvent) => {
    if (!swipeStart.current) return;
    const dx = e.clientX - swipeStart.current[0];
    const dy = e.clientY - swipeStart.current[1];
    swipeStart.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    swiped.current = true;
    setIndex((i) => (i + (dx < 0 ? 1 : SLIDES.length - 1)) % SLIDES.length);
  };

  const open = () => {
    const colors = PALETTES[choice].colors;
    if (colors) {
      // put the chosen colors in the address, where the studio reads them
      const url = new URL(
        shareUrl({ options: optionsFor(preset, colors), sizeValue: '1920x1080', customWidth: 1200, customHeight: 630 }),
      );
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + url.hash);
    }
    onOpen(preset);
  };

  // animate only while the section is on screen
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    if (canvasRef.current) watcher.observe(canvasRef.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(960 * dpr);
    const targetH = Math.round(600 * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const options = optionsFor(preset, PALETTES[choice].colors);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    startRef.current ||= performance.now();
    const start = startRef.current;
    let raf = 0;
    let last = 0;

    const renderFrame = (now: number) => {
      const u = ((now - start) / ((options.loopSeconds || 12) * 1000)) % 1;
      paint(ctx, canvas.width, canvas.height, u, options);

      // the old colors keep moving on the part the new ones haven't reached
      const slide = slideRef.current;
      if (!slide) return;
      slide.start ??= now;
      const p = Math.max(0, (now - slide.start) / SLIDE_MS);
      if (p >= 1 || slide.scene !== preset.name) {
        slideRef.current = null;
        return;
      }
      const eased = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      const edge = canvas.width * eased;
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge, 0, canvas.width - edge, canvas.height);
      ctx.clip();
      paint(ctx, canvas.width, canvas.height, u, { ...options, colors: slide.from });
      ctx.restore();
    };

    // Always paint once immediately so it isn't blank before intersection
    renderFrame(performance.now());

    const draw = (now: number) => {
      if (!visible || still) return;
      raf = requestAnimationFrame(draw);
      if (!slideRef.current && now - last < 30) return;
      last = now;
      renderFrame(now);
    };

    if (visible && !still) raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [preset, visible, choice]);

  // move on by itself, unless the visitor prefers less motion
  useEffect(() => {
    if (!visible || picked || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [index, visible, picked, paused]);

  // start the slideshow again a while after the last color pick
  useEffect(() => {
    if (!picked) return;
    const timer = setTimeout(() => setPicked(false), 12000);
    return () => clearTimeout(timer);
  }, [picked, choice]);

  useEffect(() => {
    const onScroll = () => {
      const scenes = document.getElementById('scenes');
      if (!scenes) return;
      // fade out once the top of the library is close to entering the viewport
      setShowCue(scenes.getBoundingClientRect().top > window.innerHeight * 0.92);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="showcase" className="showcase" aria-label="Live layout preview">
      <div className="showcase-stage">
        <button type="button" className="laptop"
          onPointerDown={onSwipeStart}
          onPointerUp={onSwipeEnd}
          onClick={() => {
            // a swipe shouldn't also open the studio
            if (!swiped.current) open();
            swiped.current = false;
          }} aria-label={`Open ${label} in the studio`}>
          <span className="laptop-lid">
            <span className="laptop-screen">
              <canvas ref={canvasRef} width={960} height={600} />
              <span className="mock" aria-hidden="true">
                <span className="mock-nav">
                  <b>BackLit</b>
                  <span>Home&emsp;Work&emsp;Contact</span>
                </span>
                <span className="mock-hero">
                  <span className="mock-title">Made with BackLit</span>
                  <span className="mock-text">Tune the palette, export, and drop it in.</span>
                  <span className="mock-buttons">
                    <span>Get started</span>
                    <span>Learn more</span>
                  </span>
                </span>
              </span>
            </span>
          </span>
          <span className="laptop-base" />
        </button>
        <div className="swatch-rail" role="group" aria-label="Color preset">
          {PALETTES.map((palette, i) => {
            const [, one, two, three] = palette.colors ?? originalColors(preset);
            return (
              <button
                key={palette.name}
                type="button"
                title={palette.name}
                aria-label={`${palette.name} colors`}
                aria-pressed={choice === i}
                style={{ background: `conic-gradient(${one} 0 33%, ${two} 0 66%, ${three} 0)` }}
                onClick={() => pickColors(i)}
              />
            );
          })}
        </div>
      </div>
      <h3>{label}</h3>
      <p>{preset.tagline}</p>
      <div className="showcase-dots">
        {SLIDES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-label={`Show ${LABELS[s.name] ?? s.name}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
        <button
          type="button"
          className="showcase-pause"
          aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
          title={paused ? 'Play slideshow' : 'Pause slideshow'}
          onClick={() => {
            setPaused((p) => !p);
            setPicked(false);
          }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M4 2.5v11l9-5.5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} />
          </svg>
        </button>
      </div>
      <button type="button" className="showcase-open" onClick={open}>
        Open in studio →
      </button>
      <button
        type="button"
        className={`showcase-cue${showCue ? '' : ' is-hidden'}`}
        onClick={() => document.getElementById('scenes')?.scrollIntoView({ behavior: 'smooth' })}
      >
        Scroll to see more
      </button>
    </section>
  );
}
