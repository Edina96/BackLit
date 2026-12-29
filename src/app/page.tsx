'use client';

import { useEffect, useState } from 'react';
import { STYLE_PRESETS, type StylePreset } from '@/lib/presets';
import { HomePage } from '@/components/HomePage';
import { StudioPage } from '@/components/StudioPage';

function getPresetFromUrl(): StylePreset | null {
  if (typeof window === 'undefined') return null;
  const style = new URLSearchParams(window.location.search).get('style');
  return STYLE_PRESETS.find((p) => p.name === style) ?? null;
}

export default function Page() {
  const [activePreset, setActivePreset] = useState<StylePreset | null>(null);

  useEffect(() => {
    setActivePreset(getPresetFromUrl());
    const onPopState = () => setActivePreset(getPresetFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openStyle = (preset: StylePreset) => {
    const url = new URL(window.location.href);
    url.searchParams.set('style', preset.name);
    window.history.pushState({}, '', url.toString());
    setActivePreset(preset);
  };

  const goHome = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('style');
    window.history.pushState({}, '', url.toString());
    setActivePreset(null);
  };

  if (activePreset) {
    return <StudioPage initialPreset={activePreset} onBack={goHome} />;
  }
  return <HomePage onOpenStyle={openStyle} />;
}