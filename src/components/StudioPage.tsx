import BacklitStudio from './BacklitStudio';
import type { StylePreset } from '../lib/presets';

interface Props {
  initialPreset: StylePreset;
  onBack: () => void;
}

export function StudioPage({ initialPreset, onBack }: Props) {
  return <BacklitStudio key={initialPreset.name} initialStyle={initialPreset.name} onBack={onBack} />;
}