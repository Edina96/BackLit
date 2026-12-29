import type { StyleName } from './types';

export interface StylePreset {
  name: StyleName;
  tagline: string;
  colors: [string, string, string, string];
  density: number;
}

export const STYLE_PRESETS: StylePreset[] = [
  { name: 'LiquidMetal', tagline: 'Molten chrome flow', colors: ['#08090c', '#3b4252', '#9aa5b8', '#f4f7fb'], density: 1 },
  { name: 'SparkleWave', tagline: 'Luminous ribbons & glitter dust', colors: ['#04050a', '#dc2626', '#f59e0b', '#fef08a'], density: 1 },
  { name: 'AzureFlow', tagline: 'Sheer blue ribbons & light dust', colors: ['#000000', '#1c4fd8', '#5aa9ff', '#eaf6ff'], density: 1 },
  { name: 'Aurora', tagline: 'Ribbons & soft horizon glow', colors: ['#030306', '#ffa65c', '#9b5cf6', '#35c8f5'], density: 0.85 },
  { name: 'SpectrumRibbon', tagline: 'Silk rainbow wave filaments', colors: ['#000000', '#06b6d4', '#facc15', '#ec4899'], density: 0.9 },
  { name: 'Silk', tagline: 'Specular draped folds', colors: ['#2b0610', '#8a1230', '#c9385a', '#ffd9d2'], density: 1 },
  { name: 'NavyWave', tagline: 'Deep swells & smooth gradients', colors: ['#080b22', '#3b52e0', '#95a3ee', '#f9f9ff'], density: 0.9 },
  { name: 'Waves', tagline: 'Layered sine swells', colors: ['#06283d', '#1363df', '#47b5ff', '#dff6ff'], density: 1 },
  { name: 'Rain', tagline: 'Streaks & surface ripples', colors: ['#060a14', '#7fb4ff', '#d6ecff', '#16243f'], density: 1 },
  { name: 'SunsetClouds', tagline: 'Layered dusk formations', colors: ['#263f4b', '#f6c78c', '#e8753f', '#b5333b'], density: 0.95 },
  { name: 'DiamondClouds', tagline: 'Faceted sky & star glints', colors: ['#7392e3', '#f1c4e6', '#d5d9ff', '#ffffff'], density: 1 },
  { name: 'Renaissance', tagline: 'Arched clouds & gilt framing', colors: ['#f1eadb', '#8fa3b5', '#c48a66', '#4a3426'], density: 0.9 },
  { name: 'Stars', tagline: 'Twinkling starfield', colors: ['#05060f', '#ffffff', '#9bb8ff', '#ffd9a0'], density: 1 },
  { name: 'Orbits', tagline: 'Telemetry rings & satellites', colors: ['#03040c', '#7df9ff', '#b388ff', '#ffcf70'], density: 1 },
  { name: 'Globe', tagline: 'Rotating procedural planet', colors: ['#050914', '#1d4e89', '#7ee0c3', '#dbe7ff'], density: 1 },
  { name: 'LightRays', tagline: 'Volumetric beams & horizon arc', colors: ['#03040f', '#2231c9', '#86dcff', '#8a5cff'], density: 1 },
  { name: 'Beams', tagline: 'Diagonal light streaks', colors: ['#020817', '#38bdf8', '#818cf8', '#f0abfc'], density: 1 },
  { name: 'Torch', tagline: 'Spotlight reveal canvas', colors: ['#000000', '#fff4da', '#5a4d3a', '#ffffff'], density: 1 },
  { name: 'GlassOrb', tagline: 'Refractive sphere & caustic rings', colors: ['#05040e', '#2b1fe8', '#46d6ff', '#ee5fc9'], density: 1 },
  { name: 'Glass', tagline: 'Fluted refraction panels', colors: ['#141422', '#ff7a59', '#7b61ff', '#22c1c3'], density: 1 },
  { name: 'Y2K', tagline: 'Chrome orbs & 4-point sparkles', colors: ['#bfe3ff', '#ff7ed4', '#b9a4ff', '#ffffff'], density: 1 },
  { name: 'Cybercore', tagline: 'Perspective grid & matrix rain', colors: ['#02060a', '#00e5ff', '#7cff6b', '#ff2bd6'], density: 1 },
  { name: 'GlitchArt', tagline: 'Signal tears & RGB blocks', colors: ['#09070f', '#ff2a6d', '#05d9e8', '#d1f7ff'], density: 1 },
  { name: 'DotGrid', tagline: 'Reactive matrix & highlights', colors: ['#09090b', '#3f3f46', '#34d399', '#ffffff'], density: 1 },
  { name: 'Painterly', tagline: 'Vector-field brush strokes', colors: ['#0b1f4d', '#1f5aa6', '#5fa8d3', '#ffd23f'], density: 1 },
  { name: 'PixelArt', tagline: 'Retro sky, sun & reflections', colors: ['#140f35', '#5b2a75', '#e8607a', '#ffd27a'], density: 1 },
  { name: 'DitherPlanet', tagline: 'Bayer-dithered orbital horizon', colors: ['#0f0f10', '#77777c', '#f2f2f4', '#6a6a72'], density: 1 },
];
