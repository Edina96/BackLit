import { useEffect, useRef, useState } from 'react';
import { createDefaultOptions, DEF, LABELS } from '../lib/constants';
import { paint } from '../lib/engine/paint';
import { STYLE_PRESETS, type StylePreset } from '../lib/presets';
import type { StudioOptions } from '../lib/types';
import './pagePreview.css';
import './showcase.css';

const PICKS = ['LiquidMetal', 'SparkleWave', 'AzureFlow', 'Aurora', 'Stars', 'GlassOrb'];
const SLIDES = PICKS.map((name) => STYLE_PRESETS.find((p) => p.name === name)).filter(Boolean) as StylePreset[];
const SECONDS = 6;

export default function Showcase({ onOpen }: { onOpen: (preset: StylePreset) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const preset = SLIDES[index];
  const label = LABELS[preset.name] ?? preset.name;
  const [showCue, setShowCue] = useState(true);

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

    const options: StudioOptions = {
      ...createDefaultOptions(false),
      style: preset.name,
      colors: [...(DEF[preset.name] ?? preset.colors)] as StudioOptions['colors'],
    };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;
    let last = 0;

    const renderFrame = (now: number) => {
      const u = ((now - start) / ((options.loopSeconds || 12) * 1000)) % 1;
      paint(ctx, canvas.width, canvas.height, u, options);
    };

    // Always paint once immediately so it isn't blank before intersection
    renderFrame(start);

    const draw = (now: number) => {
      if (!visible || still) return;
      raf = requestAnimationFrame(draw);
      if (now - last < 30) return;
      last = now;
      renderFrame(now);
    };

    if (visible && !still) raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [preset, visible]);

  // move on by itself, unless the visitor prefers less motion
  useEffect(() => {
    if (!visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [index, visible]);
    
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
      <button type="button" className="laptop" onClick={() => onOpen(preset)} aria-label={`Open ${label} in the studio`}>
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
      </div>
      <button type="button" className="showcase-open" onClick={() => onOpen(preset)}>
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
