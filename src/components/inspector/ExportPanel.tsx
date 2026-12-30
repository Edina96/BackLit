'use client';

import { useEffect, useState } from 'react';
import { SIZE_PRESETS } from '@/lib/constants';
import { exportGif } from '@/lib/export/gif';
import { exportPng } from '@/lib/export/png';
import { exportVideo } from '@/lib/export/video';
import type { StudioAssets, StudioOptions } from '@/lib/types';

interface ExportPanelProps {
  options: StudioOptions;
  assets: StudioAssets;
  sizeValue: string;
  customWidth: number;
  customHeight: number;
  onSizeChange: (val: string) => void;
  onCustomWidthChange: (val: number) => void;
  onCustomHeightChange: (val: number) => void;
  currentTimeRef: React.RefObject<number>;
}

export default function ExportPanel({
  options,
  assets,
  sizeValue,
  customWidth,
  customHeight,
  onSizeChange,
  onCustomWidthChange,
  onCustomHeightChange,
  currentTimeRef,
}: ExportPanelProps) {
    const [gifWidth, setGifWidth] = useState(480);
    const [gifFps, setGifFps] = useState(20);
    const [videoFps, setVideoFps] = useState(30);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [message, setMessage] = useState('');
    
    // clear the result message after a few seconds, but not while exporting
    useEffect(() => {
        if (busy || !message) return;
        const timer = setTimeout(() => setMessage(''), 5000);
        return () => clearTimeout(timer);
    }, [busy, message]);
    
    const getDims = (): [number, number] => {
        if (sizeValue === 'custom') {
            return [
                Math.max(200, Math.min(4096, customWidth || 1200)),
                Math.max(200, Math.min(4096, customHeight || 630)),
            ];
        }
        const [w, h] = sizeValue.split('x').map(Number);
        return [w, h];
    };
    
    const handlePng = async () => {
        setBusy(true);
        try {
            const [w, h] = getDims();
            const msg = await exportPng(w, h, currentTimeRef.current, options, assets);
            setProgress(null);
            setMessage(msg);
        } catch (err) {
            setProgress(null);
            setMessage(err instanceof Error ? err.message : 'PNG export failed.');
        } finally {
            setBusy(false);
        }
    };
    
    const handleVideo = async () => {
        setBusy(true);
        try {
            const [w, h] = getDims();
            const msg = await exportVideo({
                width: w,
                height: h,
                fps: videoFps,
                options,
                assets,
                onProgress: (pct, text) => {
                    setProgress(pct);
                    setMessage(text);
                },
            });
            setProgress(null);
            setMessage(msg);
        } catch {
            setProgress(null);
            setMessage('The video could not be made. Try a smaller size or 30 fps.');
        } finally {
            setBusy(false);
        }
    };
    
    const handleGif = async () => {
        setBusy(true);
        try {
            const [w, h] = getDims();
            const msg = await exportGif({
                sourceWidth: w,
                sourceHeight: h,
                outputWidth: gifWidth,
                fps: gifFps,
                options,
                assets,
                onProgress: (pct, text) => {
                    setProgress(pct);
                    setMessage(text);
                },
            });
            setProgress(null);
            setMessage(msg);
        } catch {
            setProgress(null);
            setMessage('The GIF could not be made. Try a smaller width or a shorter loop.');
        } finally {
            setBusy(false);
        }
    };
    
    return (
            <>
            <div className="group">
            <h2 className="group-title">Canvas Resolution</h2>
            <div className="field">
            <label htmlFor="size">Preset size</label>
            <select
            id="size"
            style={{ marginTop: 6 }}
            value={sizeValue}
            onChange={(e) => onSizeChange(e.target.value)}
            >
            {SIZE_PRESETS.map((p) => (
                                      <option key={p.value} value={p.value}>
                                      {p.label}
                                      </option>
                                      ))}
            </select>
            {sizeValue === 'custom' && (
                                        <div className="custom-dims">
                                        <div>
                                        <label htmlFor="cw" style={{ marginBottom: 4 }}>
                                        Width (px)
                                        </label>
                                        <input
                                        id="cw"
                                        type="number"
                                        min={200}
                                        max={4096}
                                        step={10}
                                        value={customWidth}
                                        onChange={(e) => onCustomWidthChange(+e.target.value)}
                                        />
                                        </div>
                                        <div>
                                        <label htmlFor="ch" style={{ marginBottom: 4 }}>
                                        Height (px)
                                        </label>
                                        <input
                                        id="ch"
                                        type="number"
                                        min={200}
                                        max={4096}
                                        step={10}
                                        value={customHeight}
                                        onChange={(e) => onCustomHeightChange(+e.target.value)}
                                        />
                                        </div>
                                        </div>
                                        )}
            </div>
            </div>
            
            <div className="group">
            <h2 className="group-title">Render Assets</h2>
            <div className="field">
            <button
            className="btn btn-primary btn-lg"
            type="button"
            disabled={busy || options.still}
            onClick={handleVideo}
            >
            Download Seamless Video
            </button>
            </div>
            <div className="row">
            <button className="btn" type="button" disabled={busy} onClick={handlePng}>
            Download PNG
            </button>
            <button
            className="btn"
            type="button"
            disabled={busy || options.still}
            onClick={handleGif}
            >
            Download GIF
            </button>
            </div>
            <div className="field" style={{ marginTop: 14 }}>
            <label htmlFor="gw">GIF output width</label>
            <select
            id="gw"
            style={{ marginTop: 6 }}
            value={gifWidth}
            onChange={(e) => setGifWidth(+e.target.value)}
            >
            <option value={480}>480 px (compact file)</option>
            <option value={720}>720 px (balanced)</option>
            <option value={960}>960 px (high detail)</option>
            </select>
            </div>
            <div className="row" style={{ marginTop: 12 }}>
            <div>
            <label htmlFor="gfps">GIF smoothness</label>
            <select id="gfps" value={gifFps} onChange={(e) => setGifFps(+e.target.value)}>
            <option value={12}>12 fps (small)</option>
            <option value={20}>20 fps</option>
            <option value={25}>25 fps (smooth)</option>
            </select>
            </div>
            <div>
            <label htmlFor="vfps">Video frame rate</label>
            <select id="vfps" value={videoFps} onChange={(e) => setVideoFps(+e.target.value)}>
            <option value={30}>30 fps</option>
            <option value={60}>60 fps</option>
            </select>
            </div>
            </div>
            {message && (
                         <div className="status-box" role="status">
                         <span>{message}</span>
                         <div className={`progress-track${progress !== null ? ' active' : ''}`}>
                         <div className="progress-fill" style={{ width: `${Math.min(100, progress ?? 0)}%` }} />
                         </div>
                         </div>
                         )}
            </div>
            </>
            );
}
