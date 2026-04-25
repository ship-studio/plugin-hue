import { useState } from 'react';
import { HueModal } from './HueModal';
import { useInjectStyles } from './styles';

export function ToolbarButton() {
  const [open, setOpen] = useState(false);
  useInjectStyles();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Hue"
        className="toolbar-icon-btn"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Stacked swatches — a system of colors rather than a single hue */}
          <rect x="3" y="3" width="14" height="14" rx="3" />
          <rect x="7" y="7" width="14" height="14" rx="3" />
        </svg>
      </button>
      {open && <HueModal onClose={() => setOpen(false)} />}
    </>
  );
}
