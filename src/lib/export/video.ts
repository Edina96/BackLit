import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { paint } from '@/lib/engine/paint';
import type { StudioAssets, StudioOptions } from '@/lib/types';
import { downloadBlob } from './download';

interface VideoExportParams {
  width: number;
  height: number;
  fps: number;
  options: StudioOptions;
  assets: StudioAssets;
  onProgress: (pct: number | null, message: string) => void;
}

async function recordFallback({
  width,
  height,
  options,
  assets,
  onProgress,
}: Omit<VideoExportParams, 'fps'>): Promise<string> {
  const mimeType =
    typeof MediaRecorder !== 'undefined'
      ? ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) =>
          MediaRecorder.isTypeSupported(t),
        )
      : undefined;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!mimeType || !ctx || typeof canvas.captureStream !== 'function') {
    throw new Error('This browser cannot record video. Try a current desktop browser.');
  }

  const secs = Math.max(1, Math.round(options.loopSeconds || 12));
  const parts: BlobPart[] = [];
  paint(ctx, width, height, 0, options, assets);

  const recorder = new MediaRecorder(canvas.captureStream(30), {
    mimeType,
    videoBitsPerSecond: 12e6,
  });

  const done = new Promise<void>((resolve, reject) => {
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error('Video recording failed.'));
  });

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) parts.push(e.data);
  };
  recorder.start();

  const startedAt = performance.now();
  await new Promise<void>((resolve) => {
    const step = (now: number) => {
      const q = Math.max(0, now - startedAt) / 1000 / secs;
      if (q >= 1) return resolve();
      paint(ctx, width, height, q, options, assets);
      onProgress(q * 100, `Recording video: ${Math.round(q * 100)}% — keep this tab open.`);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  await done;

  const ext = mimeType.includes('mp4') ? '.mp4' : '.webm';
  const filename = `backlit-${options.style.toLowerCase()}${ext}`;
  return downloadBlob(new Blob(parts, { type: mimeType }), filename);
}

export async function exportVideo({
  width,
  height,
  fps,
  options,
  assets,
  onProgress,
}: VideoExportParams): Promise<string> {
  const w = width - (width % 2);
  const h = height - (height % 2);
  const secs = Math.max(1, Math.round(options.loopSeconds || 12));
  const totalFrames = secs * fps;

  const encoderConfig: VideoEncoderConfig = {
    codec: 'avc1.640034',
    width: w,
    height: h,
    framerate: fps,
    bitrate: Math.min(40e6, Math.round(w * h * fps * 0.16)),
  };

  let canEncode = false;
  try {
    canEncode =
      typeof VideoEncoder !== 'undefined' &&
      (await VideoEncoder.isConfigSupported(encoderConfig)).supported === true;
  } catch {
    canEncode = false;
  }

  if (!canEncode) {
    return recordFallback({ width: w, height: h, options, assets, onProgress });
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create 2D canvas context.');

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width: w, height: h, frameRate: fps },
    fastStart: 'in-memory',
  });

  let encodeError: unknown = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encodeError = err;
    },
  });
  encoder.configure(encoderConfig);

  for (let i = 0; i < totalFrames; i++) {
    paint(ctx, w, h, i / totalFrames, options, assets);
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round((i * 1e6) / fps),
      duration: Math.round(1e6 / fps),
    });
    encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
    frame.close();

    while (encoder.encodeQueueSize > 4 && !encodeError) {
      await new Promise((r) => setTimeout(r, 4));
    }
    if (encodeError) throw encodeError;

    if (i % 5 === 0) {
      const pct = (i / totalFrames) * 100;
      onProgress(pct, `Rendering video: ${Math.round(pct)}%`);
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  await encoder.flush();
  encoder.close();
  muxer.finalize();

  const filename = `backlit-${options.style.toLowerCase()}.mp4`;
  return downloadBlob(new Blob([muxer.target.buffer], { type: 'video/mp4' }), filename);
}
