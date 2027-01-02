'use client';

import { useRef, useState } from 'react';
import ColorSwatches from './ColorField';
import type { LogoPlacement, StudioAssets, StudioOptions, TextConfig } from '@/lib/types';

interface TextPanelProps {
    options: StudioOptions;
    assets: StudioAssets;
    onTextChange: (patch: Partial<TextConfig>) => void;
    onAssetsChange: (updater: (prev: StudioAssets) => StudioAssets) => void;
}

const rangeBg = (value: number, min: number, max: number) =>
    ({ '--p': `${((value - min) / (max - min)) * 100}%` }) as React.CSSProperties;

export default function TextPanel({
    options,
    assets,
    onTextChange,
    onAssetsChange,
}: TextPanelProps) {
    const [fontMsg, setFontMsg] = useState('');
    const [importedFonts, setImportedFonts] = useState<{ label: string; value: string }[]>([]);
    const t = options.text;

    const handleFontUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
            const dataUrl = String(reader.result);
            const name = `Imported${importedFonts.length + 1}`;
            try {
                const face = await new FontFace(name, `url(${dataUrl})`, { weight: '100 900' }).load();
                document.fonts.add(face);
                onAssetsChange((prev) => ({ ...prev, fonts: { ...prev.fonts, [name]: dataUrl } }));
                setImportedFonts((prev) => [...prev, { label: file.name.replace(/\.[^.]+$/, ''), value: name }]);
                onTextChange({ font: name });
                setFontMsg(t.value.trim() ? 'Font applied.' : 'Font ready. Type some text to see it.');
            } catch {
                setFontMsg('That file could not be read as a font. Try another one.');
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const logoInputRef = useRef<HTMLInputElement>(null);
    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => onAssetsChange((prev) => ({ ...prev, logoImg: img }));
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    };

    return (
        <>
            <div className="group">
                <h2 className="group-title">Overlay Copy</h2>
                <div className="field">
                    <label htmlFor="tv" style={{ marginBottom: 5 }}>
                        Text
                    </label>
                    <textarea
                        id="tv"
                        placeholder="Type your headline or phrase…"
                        value={t.value}
                        onChange={(e) => onTextChange({ value: e.target.value })}
                    />
                </div>
                <div className="field">
                    <label htmlFor="tf">Typeface</label>
                    <select
                        id="tf"
                        style={{ marginTop: 6 }}
                        value={t.font}
                        onChange={(e) => onTextChange({ font: e.target.value })}
                    >
                        <option value="system-ui, sans-serif">Sans-serif</option>
                        <option value="Georgia, serif">Editorial Serif</option>
                        <option value="ui-monospace, monospace">Monospace</option>
                        <option value="cursive">Handwritten</option>
                        {importedFonts.map((f) => (
                            <option key={f.value} value={f.value}>
                                {f.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="ts">Font size</label>
                        <span className="val">{t.size}%</span>
                    </div>
                    <input id="ts" type="range" min={2} max={40} step={0.5} value={t.size} style={rangeBg(t.size, 2, 40)} onChange={(e) => onTextChange({ size: +e.target.value })}
                    />
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="tls">Letter spacing</label>
                        <span className="val">{t.ls}%</span>
                    </div>
                    <input id="tls" type="range" min={-5} max={50} step={1} value={t.ls} style={rangeBg(t.ls, -5, 50)} onChange={(e) => onTextChange({ ls: +e.target.value })}
                    />
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="tws">Word spacing</label>
                        <span className="val">{t.ws}%</span>
                    </div>
                    <input id="tws" type="range" min={-20} max={200} step={5} value={t.ws} style={rangeBg(t.ws, -20, 200)} onChange={(e) => onTextChange({ ws: +e.target.value })}
                    />
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="tlh">Line spacing</label>
                        <span className="val">{t.lh}%</span>
                    </div>
                    <input id="tlh" type="range" min={70} max={300} step={5} value={t.lh} style={rangeBg(t.lh, 70, 300)} onChange={(e) => onTextChange({ lh: +e.target.value })}
                    />
                </div>
                <div className="field">
                    <div className="field-head" style={{ marginBottom: 6 }}>
                        <span className="label">Text alignment</span>
                        <span className="val" style={{ textTransform: 'capitalize' }}>
                            {t.ta || t.align}
                        </span>
                    </div>
                    <div
                        className="tabs"
                        role="group"
                        aria-label="Text alignment"
                        style={{ margin: 0, gridTemplateColumns: 'repeat(3, 1fr)' }}
                    >
                        {(
                            [
                                {
                                    value: 'left',
                                    label: 'Align left',
                                    icon: (
                                        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M2.5 3.5h11" />
                                            <path d="M2.5 6.8h7.5" />
                                            <path d="M2.5 10.1h11" />
                                            <path d="M2.5 13.4h6" />
                                        </svg>
                                    ),
                                },
                                {
                                    value: 'center',
                                    label: 'Align center',
                                    icon: (
                                        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M2.5 3.5h11" />
                                            <path d="M4.5 6.8h7" />
                                            <path d="M2.5 10.1h11" />
                                            <path d="M5 13.4h6" />
                                        </svg>
                                    ),
                                },
                                {
                                    value: 'right',
                                    label: 'Align right',
                                    icon: (
                                        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M2.5 3.5h11" />
                                            <path d="M6 6.8h7.5" />
                                            <path d="M2.5 10.1h11" />
                                            <path d="M7.5 13.4h6" />
                                        </svg>
                                    ),
                                },
                            ] as const
                        ).map((item) => {
                            const active = (t.ta || t.align) === item.value;
                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    aria-label={item.label}
                                    title={item.label}
                                    aria-pressed={active}
                                    onClick={() => onTextChange({ ta: item.value })}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {item.icon}
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div className="field">
                    <div className="field-head" style={{ marginBottom: 6 }}>
                        <span className="label">Text Position</span>
                        <span className="val" style={{ textTransform: 'capitalize' }}>
                            {t.y === 0.15 ? 'Top' : t.y === 0.5 ? 'Middle' : t.y === 0.85 ? 'Bottom' : 'Custom'}{' '}
                            {t.align}
                        </span>
                    </div>
                    <div
                        role="group"
                        aria-label="Text position"
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: 4,
                            padding: 4,
                            borderRadius: 12,
                            border: '1px solid var(--line)',
                            background: 'var(--field)',
                        }}
                    >
                        {(
                            [
                                { align: 'left', y: 0.15, label: 'Top left', path: 'M11 11 5 5M5 9.5V5h4.5' },
                                { align: 'center', y: 0.15, label: 'Top center', path: 'M8 12V4M4.5 7.5 8 4l3.5 3.5' },
                                { align: 'right', y: 0.15, label: 'Top right', path: 'M5 11l6-6M6.5 5H11v4.5' },
                                { align: 'left', y: 0.5, label: 'Middle left', path: 'M12 8H4M7.5 4.5 4 8l3.5 3.5' },
                                { align: 'center', y: 0.5, label: 'Center', path: '' },
                                { align: 'right', y: 0.5, label: 'Middle right', path: 'M4 8h8M8.5 4.5 12 8l-3.5 3.5' },
                                { align: 'left', y: 0.85, label: 'Bottom left', path: 'M11 5l-6 6M9.5 11H5V6.5' },
                                { align: 'center', y: 0.85, label: 'Bottom center', path: 'M8 4v8M4.5 8.5 8 12l3.5-3.5' },
                                { align: 'right', y: 0.85, label: 'Bottom right', path: 'M5 5l6 6M6.5 11H11V6.5' },
                            ] as const
                        ).map((cell) => {
                            const active = t.align === cell.align && t.y === cell.y;
                            return (
                                <button
                                    key={`${cell.align}-${cell.y}`}
                                    type="button"
                                    aria-label={cell.label}
                                    title={cell.label}
                                    aria-pressed={active}
                                    onClick={() => onTextChange({ align: cell.align, y: cell.y })}
                                    style={{
                                        height: 30,
                                        padding: 0,
                                        border: 0,
                                        borderRadius: 8,
                                        background: active ? 'var(--act)' : 'transparent',
                                        color: active ? '#fff' : 'var(--mute)',
                                        display: 'grid',
                                        placeItems: 'center',
                                        cursor: 'pointer',
                                        transition: 'background .15s, color .15s',
                                    }}
                                >
                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        {cell.path ? (
                                            <path d={cell.path} />
                                        ) : (
                                            <rect x="6" y="6" width="4" height="4" rx="1" fill="currentColor" stroke="none" />
                                        )}
                                    </svg>
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="font-file">Import a font (TTF, OTF, WOFF, WOFF2)</label>
                    <input id="font-file" type="file" accept=".ttf,.otf,.woff,.woff2" onChange={handleFontUpload} />
                    {fontMsg && <p className="note" role="status" style={{ margin: '6px 0 0' }}>{fontMsg}</p>}
                </div>
            </div>

            <div className="group">
                <h2 className="group-title">Color &amp; Shadow</h2>
                <div style={{ marginBottom: 15 }}>
                    <ColorSwatches
                        items={[
                            { label: 'Text', name: 'Text color', value: t.color, onChange: (color) => onTextChange({ color }) },
                            { label: 'Shadow', name: 'Shadow color', value: t.sc, onChange: (sc) => onTextChange({ sc }) },
                        ]}
                    />
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="sa">Shadow opacity</label>
                        <span className="val">{Math.round(t.sa * 100)}%</span>
                    </div>
                    <input id="sa" type="range" min={0} max={1} step={0.05} value={t.sa} style={rangeBg(t.sa, 0, 1)} onChange={(e) => onTextChange({ sa: +e.target.value })}
                    />
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="sb">Shadow blur</label>
                        <span className="val">{t.blur.toFixed(2)}</span>
                    </div>
                    <input id="sb" type="range" min={0} max={1} step={0.05} value={t.blur} style={rangeBg(t.blur, 0, 1)} onChange={(e) => onTextChange({ blur: +e.target.value })}
                    />
                </div>
                <div className="field">
                    <div className="field-head">
                        <label htmlFor="sd">Shadow distance</label>
                        <span className="val">{t.dist.toFixed(2)}</span>
                    </div>
                    <input id="sd" type="range" min={0} max={0.3} step={0.01} value={t.dist} style={rangeBg(t.dist, 0, 0.3)} onChange={(e) => onTextChange({ dist: +e.target.value })}
                    />
                </div>
            </div>

            <div className="group">
                <h2 className="group-title">Logo Upload</h2>
                <div className="field">
                    <input ref={logoInputRef} id="logo-file" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogoUpload}
                    />
                </div>
                {assets.logoImg && (
                    <>
                        <div className="field">
                            <label htmlFor="logo-pos">Placement</label>
                            <select
                                id="logo-pos"
                                style={{ marginTop: 6 }}
                                value={assets.logoState.pos}
                                onChange={(e) =>
                                    onAssetsChange((p) => ({
                                        ...p,
                                        logoState: { ...p.logoState, pos: e.target.value as LogoPlacement },
                                    }))
                                }
                            >
                                <option value="above">Above text</option>
                                <option value="below">Below text</option>
                                <option value="tl">Top left</option>
                                <option value="tr">Top right</option>
                                <option value="bl">Bottom left</option>
                                <option value="br">Bottom right</option>
                                <option value="center">Center</option>
                            </select>
                        </div>
                        <div className="field">
                            <div className="field-head">
                                <label htmlFor="logo-sz">Logo size</label>
                                <span className="val">{assets.logoState.size}%</span>
                            </div>
                            <input
                                id="logo-sz" type="range"
                                min={4}
                                max={45}
                                step={1}
                                value={assets.logoState.size}
                                style={rangeBg(assets.logoState.size, 4, 45)}
                                onChange={(e) =>
                                    onAssetsChange((p) => ({
                                        ...p,
                                        logoState: { ...p.logoState, size: +e.target.value },
                                    }))
                                }
                            />
                        </div>
                        <div className="field">
                            <div className="field-head">
                                <label htmlFor="logo-op">Logo opacity</label>
                                <span className="val">{Math.round(assets.logoState.opacity * 100)}%</span>
                            </div>
                            <input
                                id="logo-op"
                                type="range"
                                min={0.1}
                                max={1}
                                step={0.05}
                                value={assets.logoState.opacity}
                                style={rangeBg(assets.logoState.opacity, 0.1, 1)}
                                onChange={(e) =>
                                    onAssetsChange((p) => ({
                                        ...p,
                                        logoState: { ...p.logoState, opacity: +e.target.value },
                                    }))
                                }
                            />
                        </div>
                        <div className="field">
                            <button
                                className="btn"
                                type="button"
                                style={{ width: '100%' }}
                                onClick={() => {
                                    onAssetsChange((p) => ({ ...p, logoImg: null }));
                                    if (logoInputRef.current) logoInputRef.current.value = '';
                                }}
                            >
                                Remove logo
                            </button>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
