import { useEffect, useRef, useState } from 'react';
import { createDefaultOptions, DEF, LABELS } from '../lib/constants';
import { paint } from '../lib/engine/paint';
import type { StylePreset } from '../lib/presets';
import type { StudioOptions } from '../lib/types';

interface Props {
  preset: StylePreset;
  onSelect: (preset: StylePreset) => void;
}

// The same settings the studio opens with, so the card matches what you see inside.
const studioOptions = (preset: StylePreset): StudioOptions => ({
  ...createDefaultOptions(false),
  style: preset.name,
  colors: [...(DEF[preset.name] ?? preset.colors)] as StudioOptions['colors'],
});

export function StyleCard({ preset, onSelect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const { colors } = studioOptions(preset);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        watcher.disconnect();
      },
      { rootMargin: '300px' },
    );
    watcher.observe(canvas);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !visible) return;

    const options = studioOptions(preset);
    const draw = (t: number) => {
      try {
        paint(ctx, canvas.width, canvas.height, t, options);
      } catch (err) {
        console.warn(`Could not draw the "${preset.name}" card`, err);
      }
    };

    draw(0.25);
    if (!hovered) return;

    let raf = 0;
    const start = performance.now();
    const duration = (options.loopSeconds || 12) * 1000;
    const loop = (now: number) => {
      draw((0.25 + (now - start) / duration) % 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [hovered, preset, visible]);

  return (
    <button
      type="button"
      onClick={() => onSelect(preset)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="card"
    >
      <canvas ref={canvasRef} width={640} height={360} className="card-canvas" style={{ aspectRatio: '16 / 9' }} />
      <div className="card-info">
        <div>
          <h2 className="card-name">{LABELS[preset.name] ?? preset.name}</h2>
          <p className="muted">{preset.tagline}</p>
        </div>
        <div className="card-side">
          <div className="dots">
            {colors.map((hex, i) => (
              <span key={i} className="dot" style={{ backgroundColor: hex }} />
            ))}
          </div>
          <span className="card-try">Try it →</span>
        </div>
      </div>
    </button>
  );
}