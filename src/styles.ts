import { useEffect } from 'react';

const STYLE_ID = 'plugin-hue-styles';

export const pluginCSS = `
.hue-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}
.hue-modal {
  width: 880px;
  max-width: 95vw;
  height: 82vh;
  max-height: 82vh;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  cursor: default;
}
.hue-modal * { cursor: inherit; }
.hue-modal button:not(:disabled),
.hue-modal a,
.hue-modal [role="button"],
.hue-modal .hue-skill-card,
.hue-modal .hue-platform-card[data-state],
.hue-modal .hue-cta-card,
.hue-modal .hue-mode-tab,
.hue-modal .hue-flavor-chip,
.hue-modal .hue-preview-tab:not(:disabled),
.hue-modal .hue-modal-back { cursor: pointer; }
.hue-modal input,
.hue-modal textarea { cursor: text; }
.hue-modal button:disabled { cursor: not-allowed; }
.hue-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  flex: 0 0 auto;
}
.hue-modal-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
}
.hue-modal-back {
  background: transparent;
  border: 0;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}
.hue-modal-back:hover { background: rgba(255,255,255,0.06); }
.hue-modal-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* ── shared atoms ─────────────────────────────────── */
.hue-section {
  padding: 18px 20px;
}
.hue-section + .hue-section {
  border-top-width: 1px;
  border-top-style: solid;
}
.hue-section-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
}
.hue-h1 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 6px 0;
}
.hue-sub {
  font-size: 13px;
  line-height: 1.55;
  margin: 0 0 14px 0;
}
.hue-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.hue-btn {
  padding: 7px 12px;
  border-radius: 6px;
  border: 1px solid transparent;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  font-family: inherit;
  transition: opacity 0.15s, background 0.15s;
}
.hue-btn:hover:not(:disabled) { opacity: 0.88; }
.hue-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.hue-btn-primary { color: var(--action-text, #fff); }
.hue-btn-secondary { }
.hue-btn-ghost { background: transparent; border: 0; padding: 6px 10px; }

.hue-input,
.hue-textarea {
  width: 100%;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid;
  font-size: 13px;
  font-family: inherit;
  outline: none;
  box-sizing: border-box;
}
.hue-textarea { min-height: 64px; resize: vertical; }
.hue-input:focus,
.hue-textarea:focus { border-color: var(--accent, #4d8fff); }

.hue-pre {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  line-height: 1.55;
  padding: 10px 12px;
  border-radius: 8px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
  margin: 8px 0 0 0;
}

.hue-empty {
  padding: 32px 20px;
  text-align: center;
  font-size: 13px;
}

/* ── install view ─────────────────────────────────── */
.hue-install-pitch {
  font-size: 13px;
  line-height: 1.55;
  margin-bottom: 16px;
}
.hue-platform-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
}
.hue-platform-card {
  padding: 14px;
  border-radius: 8px;
  border: 1px solid;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.hue-platform-card[data-state="selected"] {
  border-width: 2px;
  padding: 13px;
}
.hue-platform-name {
  font-size: 13px;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.hue-platform-path {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 11px;
  word-break: break-all;
}
.hue-platform-status {
  font-size: 11px;
}

/* ── home view ────────────────────────────────────── */
.hue-home-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-bottom-width: 1px;
  border-bottom-style: solid;
}
.hue-home-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
  padding: 18px 20px;
}
.hue-skill-card {
  border: 1px solid;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  transition: transform 0.15s;
}
.hue-skill-card:hover { transform: translateY(-1px); }
.hue-skill-name-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
.hue-skill-name { font-size: 14px; font-weight: 600; }
.hue-skill-philo {
  font-size: 12px;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 34px;
}
.hue-swatches { display: flex; gap: 6px; }
.hue-swatch {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.08);
}
.hue-skill-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  align-items: center;
}
.hue-platform-badges { display: flex; gap: 4px; }
.hue-badge {
  padding: 2px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 500;
  border: 1px solid;
}

.hue-cta-card {
  border: 1px dashed;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  cursor: pointer;
  min-height: 130px;
  transition: opacity 0.15s;
}
.hue-cta-card:hover { opacity: 0.85; }
.hue-cta-icon {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

/* ── preview view ─────────────────────────────────── */
.hue-preview-tabs {
  display: flex;
  gap: 4px;
  padding: 0;
  justify-content: center;
  border-bottom-width: 1px;
  border-bottom-style: solid;
}
.hue-preview-tab {
  padding: 10px 14px;
  border-radius: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  font-family: inherit;
  position: relative;
  bottom: -1px;
  border-bottom: 2px solid transparent;
}
.hue-preview-tab[data-active="true"] {
  border-bottom-width: 2px;
  border-bottom-style: solid;
}
.hue-preview-tab:disabled {
  cursor: not-allowed;
  opacity: 0.35;
}
.hue-preview-frame-wrap {
  flex: 1 1 auto;
  position: relative;
  background: #fff;
  min-height: 0;
}
.hue-preview-frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.hue-preview-actions {
  display: flex;
  gap: 8px;
  padding: 10px 18px;
  border-top-width: 1px;
  border-top-style: solid;
  flex-wrap: wrap;
  align-items: center;
}
.hue-preview-actions .hue-spacer { flex: 1; }

/* ── generate view ────────────────────────────────── */
.hue-mode-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
}
.hue-mode-tab {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
  font-family: inherit;
}
.hue-mode-tab[data-active="true"] {
  border-color: transparent;
  font-weight: 600;
}
.hue-flavor-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.hue-flavor-chip {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid;
  background: transparent;
}
.hue-flavor-chip[data-active="true"] {
  border-color: transparent;
  font-weight: 600;
}
`;

export function useInjectStyles() {
  useEffect(() => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = pluginCSS;
    document.head.appendChild(style);
    return () => {
      document.getElementById(STYLE_ID)?.remove();
    };
  }, []);
}
