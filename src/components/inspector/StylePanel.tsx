'use client';

import { DEF, PAL } from '@/lib/constants';
import ColorSwatches from './ColorField';
import type { DotShape, MotionMode, StudioOptions, TorchReveal, TorchSource } from '@/lib/types';

interface StylePanelProps {
  options: StudioOptions;
  onChange: (patch: Partial<StudioOptions>) => void;
}

const rangeBg = (value: number, min: number, max: number) =>
  ({ '--p': `${((value - min) / (max - min)) * 100}%` }) as React.CSSProperties;

export default function StylePanel({ options, onChange }: StylePanelProps) {
  const names = ['BG', '01', '02', '03'];
  const same = (a?: readonly string[]) => a?.join().toLowerCase() === options.colors.join().toLowerCase();
  const palette = same(DEF[options.style]) ? '' : (Object.keys(PAL).find((k) => same(PAL[k])) ?? 'custom');

  return (
    <>
      <div className="group">
        <h2 className="group-title">Color &amp; Palette</h2>
        <div className="field">
          <label htmlFor="pal">Preset Palette</label>
          <select
            id="pal"
            style={{ marginTop: 6 }}
            value={palette}
            onChange={(e) => {
              const next = PAL[e.target.value] ?? DEF[options.style];
              onChange({ colors: [...next] as [string, string, string, string] });
            }}
          >
            <option value="">Style default</option>
            {palette === 'custom' && <option value="custom" disabled>Custom</option>}
            {Object.keys(PAL).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <ColorSwatches
          items={options.colors.map((hex, i) => ({
            label: names[i],
            name: i ? `Color ${i}` : 'Background color',
            value: hex,
            onChange: (next: string) => {
              const colors = [...options.colors] as [string, string, string, string];
              colors[i] = next;
              onChange({ colors });
            },
          }))}
        />
      </div>

      {options.style === 'DotGrid' && (
        <div className="group">
          <h2 className="group-title">Pattern Options</h2>
          <div className="field">
            <label htmlFor="shp">Mark shape</label>
            <select
              id="shp"
              style={{ marginTop: 6 }}
              value={options.shape}
              onChange={(e) => onChange({ shape: e.target.value as DotShape })}
            >
              <option value="dot">Dots</option>
              <option value="square">Squares</option>
              <option value="cross">Crosses</option>
            </select>
          </div>
        </div>
      )}

      {options.style === 'Torch' && (
        <div className="group">
          <h2 className="group-title">Torch Lighting</h2>
          <div className="field">
            <label htmlFor="tfrom">Light source</label>
            <select
              id="tfrom"
              style={{ marginTop: 6 }}
              value={options.from}
              onChange={(e) => onChange({ from: e.target.value as TorchSource })}
            >
              <option value="cursor">Follow cursor</option>
              <option value="left">Left edge</option>
              <option value="right">Right edge</option>
              <option value="top">Top edge</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="trev">Reveal mode</label>
            <select
              id="trev"
              style={{ marginTop: 6 }}
              value={options.reveal}
              onChange={(e) => onChange({ reveal: e.target.value as TorchReveal })}
            >
              <option value="light">Lit wall and text</option>
              <option value="invert">Inverted (dark text on light)</option>
            </select>
          </div>
        </div>
      )}

      <div className="group">
        <h2 className="group-title">Motion &amp; Timing</h2>
        <div className="field">
          <label htmlFor="md">Direction</label>
          <select
            id="md"
            style={{ marginTop: 6 }}
            value={options.mode}
            onChange={(e) => onChange({ mode: e.target.value as MotionMode })}
          >
            <option value="flow">Flow forward</option>
            <option value="reverse">Reverse</option>
            <option value="breathe">Breathe (back and forth)</option>
          </select>
        </div>
        <div className="field">
          <div className="field-head">
            <label htmlFor="am">Breathe strength</label>
            <span className="val">{Math.round(options.amount * 100)}%</span>
          </div>
          <input
            id="am"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={options.amount}
            style={rangeBg(options.amount, 0.1, 1)}
            onChange={(e) => onChange({ amount: +e.target.value })}
          />
        </div>
        <div className="field">
          <div className="field-head">
            <label htmlFor="spd">Loop duration</label>
            <span className="val">{options.loopSeconds}s</span>
          </div>
          <input
            id="spd"
            type="range"
            min={4}
            max={30}
            step={1}
            value={options.loopSeconds}
            style={rangeBg(options.loopSeconds, 4, 30)}
            onChange={(e) => onChange({ loopSeconds: +e.target.value })}
          />
        </div>
        <div className="field">
          <label className="check-row">
            <input
              id="st"
              type="checkbox"
              checked={options.still}
              onChange={(e) => onChange({ still: e.target.checked })}
            />
            Freeze as still image
          </label>
        </div>
        <div className="field">
          <div className="field-head">
            <label htmlFor="at">Frame offset</label>
            <span className="val">{options.at.toFixed(2)}</span>
          </div>
          <input
            id="at"
            type="range"
            min={0}
            max={0.995}
            step={0.005}
            value={options.at}
            style={rangeBg(options.at, 0, 0.995)}
            onChange={(e) => onChange({ at: +e.target.value })}
          />
        </div>
      </div>

      <div className="group">
        <h2 className="group-title">Composition &amp; Finish</h2>
        {options.style !== 'Torch' && (
          <div className="field">
            <label style={{ marginBottom: 6 }}>Flip</label>
            <div className="tabs" role="group" aria-label="Flip" style={{ margin: 0 }}>
              {(
                [
                  ['none', 'Off'],
                  ['horizontal', '↔'],
                  ['vertical', '↕'],
                  ['mirror', 'Mirror'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  title={value}
                  aria-label={value === 'none' ? 'No flip' : value}
                  aria-selected={(options.flip ?? 'none') === value}
                  onClick={() => onChange({ flip: value })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="field">
          <div className="field-head">
            <label htmlFor="den">Density</label>
            <span className="val">{options.density.toFixed(1)}×</span>
          </div>
          <input
            id="den"
            type="range"
            min={0.3}
            max={2}
            step={0.1}
            value={options.density}
            style={rangeBg(options.density, 0.3, 2)}
            onChange={(e) => onChange({ density: +e.target.value })}
          />
        </div>
        <div className="field">
          <div className="field-head">
            <label htmlFor="op">Scene opacity</label>
            <span className="val">{Math.round(options.opacity * 100)}%</span>
          </div>
          <input
            id="op"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={options.opacity}
            style={rangeBg(options.opacity, 0.1, 1)}
            onChange={(e) => onChange({ opacity: +e.target.value })}
          />
        </div>
        <div className="field">
          <div className="field-head">
            <label htmlFor="vg">Vignette</label>
            <span className="val">{Math.round(options.vignette * 100)}%</span>
          </div>
          <input
            id="vg"
            type="range"
            min={0}
            max={0.8}
            step={0.05}
            value={options.vignette}
            style={rangeBg(options.vignette, 0, 0.8)}
            onChange={(e) => onChange({ vignette: +e.target.value })}
          />
        </div>
        <div className="field">
          <div className="field-head">
            <label htmlFor="gr">Film grain</label>
            <span className="val">{Math.round(options.grain * 100)}%</span>
          </div>
          <input
            id="gr"
            type="range"
            min={0}
            max={0.5}
            step={0.05}
            value={options.grain}
            style={rangeBg(options.grain, 0, 0.5)}
            onChange={(e) => onChange({ grain: +e.target.value })}
          />
        </div>
      </div>
    </>
  );
}
