'use client';

import { useRef, useState } from 'react';
import './colorField.css';

export interface ColorItem {
  label: string; // short caption under the swatch
  name: string; // full name for screen readers
  value: string;
  onChange: (hex: string) => void;
}

type HSV = [number, number, number];

const toHex = ([h, s, v]: HSV) => {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(5)}${f(3)}${f(1)}`;
};

const toHsv = (hex: string): HSV => {
  const n = parseInt(hex.slice(1), 16) || 0;
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, max ? d / max : 0, max];
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));

const DropperIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m2 22 1-1h3l9-9M3 21v-3l9-9M15 6l3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3z" />
  </svg>
);

function Picker({ item }: { item: ColorItem }) {
  const [hsv, setHsv] = useState<HSV>(() => toHsv(item.value));
  const [draft, setDraft] = useState<string | null>(null);
  const area = useRef<HTMLDivElement | null>(null);
  // follow outside changes (palette, reset); otherwise keep our hue, which greys and black would lose
  const current: HSV = toHex(hsv) === item.value.toLowerCase() ? hsv : toHsv(item.value);
  const [h, s, v] = current;

  const set = (next: HSV) => {
    setHsv(next);
    setDraft(null);
    item.onChange(toHex(next));
  };

  const pick = (e: React.PointerEvent) => {
    const box = area.current!.getBoundingClientRect();
    set([h, clamp((e.clientX - box.left) / box.width), 1 - clamp((e.clientY - box.top) / box.height)]);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02],
    };
    const move = step[e.key];
    if (!move) return;
    e.preventDefault();
    set([h, clamp(s + move[0]), clamp(v + move[1])]);
  };

  const eyedrop = async () => {
    try {
      const Dropper = (window as unknown as { EyeDropper: new () => { open(): Promise<{ sRGBHex: string }> } }).EyeDropper;
      const { sRGBHex } = await new Dropper().open();
      set(toHsv(sRGBHex));
    } catch {
      // the visitor closed the eyedropper
    }
  };

  return (
    <div className="cp-panel">
      <div
        ref={area}
        className="cp-area"
        style={{ backgroundColor: `hsl(${h} 100% 50%)` }}
        tabIndex={0}
        role="slider"
        aria-label={`${item.name}: saturation and brightness`}
        aria-valuenow={Math.round(v * 100)}
        aria-valuetext={`Saturation ${Math.round(s * 100)}%, brightness ${Math.round(v * 100)}%`}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pick(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pick(e)}
      >
        <span className="cp-dot" style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: item.value }} />
      </div>
      <input
        type="range"
        className="cp-hue"
        min={0}
        max={359}
        value={Math.round(h)}
        aria-label={`${item.name}: hue`}
        onChange={(e) => set([+e.target.value, s, v])}
      />
      <div className="cp-row">
        <span className="cp-preview" style={{ background: item.value }} />
        <input
          type="text"
          className="cp-hex"
          spellCheck={false}
          maxLength={7}
          aria-label={`${item.name}: hex value`}
          value={draft ?? item.value.toUpperCase()}
          onChange={(e) => {
            setDraft(e.target.value);
            const hex = '#' + e.target.value.replace(/^#/, '');
            if (/^#[0-9a-f]{6}$/i.test(hex)) item.onChange(hex.toLowerCase());
          }}
          onBlur={() => setDraft(null)}
        />
        {typeof window !== 'undefined' && 'EyeDropper' in window ? (
          <button type="button" className="cp-drop" onClick={eyedrop} title="Pick a color from the screen">
            <DropperIcon />
          </button>
        ) : (
          // no eyedropper for web pages here (e.g. Safari): open the system color window, which has one
          <span className="cp-drop" title="Open the system color window (has an eyedropper)">
            <DropperIcon />
            <input
              type="color"
              aria-label={`${item.name}: system color window`}
              value={item.value}
              onChange={(e) => set(toHsv(e.target.value))}
            />
          </span>
        )}
      </div>
    </div>
  );
}

export default function ColorSwatches({ items }: { items: ColorItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="cp" onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}>
      <div className="cp-swatches" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            className="cp-swatch"
            aria-expanded={open === i}
            aria-label={`${item.name}, ${item.value}`}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <span className="cp-color" style={{ background: item.value }} />
            <span className="cp-label">{item.label}</span>
          </button>
        ))}
      </div>
      {open !== null && items[open] && <Picker key={open} item={items[open]} />}
    </div>
  );
}