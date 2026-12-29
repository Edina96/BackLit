'use client';

import type { InspectorTab, StudioAssets, StudioOptions, TextConfig } from '@/lib/types';
import CodePanel from './CodePanel';
import ExportPanel from './ExportPanel';
import StylePanel from './StylePanel';
import TextPanel from './TextPanel';

interface InspectorProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  options: StudioOptions;
  assets: StudioAssets;
  onOptionsChange: (patch: Partial<StudioOptions>) => void;
  onTextChange: (patch: Partial<TextConfig>) => void;
  onAssetsChange: (updater: (prev: StudioAssets) => StudioAssets) => void;
  sizeValue: string;
  customWidth: number;
  customHeight: number;
  onSizeChange: (val: string) => void;
  onCustomWidthChange: (val: number) => void;
  onCustomHeightChange: (val: number) => void;
  currentTimeRef: React.RefObject<number>;
}

const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'style', label: 'Style' },
  { id: 'text', label: 'Text' },
  { id: 'export', label: 'Export' },
  { id: 'code', label: 'Code' },
];

export default function Inspector(props: InspectorProps) {
  const { activeTab, onTabChange } = props;

  return (
    <aside aria-label="Edit controls">
      <div className="tabs" role="tablist" aria-label="Inspector sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="panels">
        <div className={`panel${activeTab === 'style' ? ' active' : ''}`} role="tabpanel">
          <StylePanel options={props.options} onChange={props.onOptionsChange} />
        </div>
        <div className={`panel${activeTab === 'text' ? ' active' : ''}`} role="tabpanel">
          <TextPanel
            options={props.options}
            assets={props.assets}
            onTextChange={props.onTextChange}
            onAssetsChange={props.onAssetsChange}
          />
        </div>
        <div className={`panel${activeTab === 'export' ? ' active' : ''}`} role="tabpanel">
          <ExportPanel
            options={props.options}
            assets={props.assets}
            sizeValue={props.sizeValue}
            customWidth={props.customWidth}
            customHeight={props.customHeight}
            onSizeChange={props.onSizeChange}
            onCustomWidthChange={props.onCustomWidthChange}
            onCustomHeightChange={props.onCustomHeightChange}
            currentTimeRef={props.currentTimeRef}
          />
        </div>
        <div className={`panel${activeTab === 'code' ? ' active' : ''}`} role="tabpanel">
          <CodePanel options={props.options} assets={props.assets} />
        </div>
      </div>
    </aside>
  );
}