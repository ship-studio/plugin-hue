import { useEffect, useState } from 'react';
import { GenerateView } from './GenerateView';
import { HomeView } from './HomeView';
import { InstallView } from './InstallView';
import { PreviewView } from './PreviewView';
import { useTheme } from './context';
import { useHueState } from './useHueState';
import type { DesignSkill, View } from './types';

interface Props {
  onClose: () => void;
}

export function HueModal({ onClose }: Props) {
  const theme = useTheme();
  const { state, refresh, installHue } = useHueState();
  const [view, setView] = useState<View | null>(null);
  const [activeSkill, setActiveSkill] = useState<DesignSkill | null>(null);

  // Auto-route to install if Hue is missing on either platform user has, otherwise home
  useEffect(() => {
    if (state.loading) return;
    if (view !== null) return;
    const anyInstalled = state.install.claude || state.install.codex;
    setView(anyInstalled ? 'home' : 'install');
  }, [state.loading, state.install.claude, state.install.codex, view]);

  // Escape closes (or backs out of preview/generate)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (view === 'preview' || view === 'generate') {
        setView('home');
        setActiveSkill(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [view, onClose]);

  const goPreview = (skill: DesignSkill) => {
    setActiveSkill(skill);
    setView('preview');
  };

  const goHome = () => {
    setActiveSkill(null);
    setView('home');
  };

  const headerTitle =
    view === 'install' ? 'Hue · Install' :
    view === 'generate' ? 'Hue · Generate' :
    view === 'preview' && activeSkill ? `Hue · ${activeSkill.displayName}` :
    'Hue';

  const showBack = view === 'preview' || view === 'generate';

  return (
    <div className="hue-modal-overlay" onClick={onClose}>
      <div
        className="hue-modal"
        style={{
          background: theme.bgPrimary,
          color: theme.textPrimary,
          border: `1px solid ${theme.border}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="hue-modal-header"
          style={{ background: theme.bgPrimary, borderBottom: `1px solid ${theme.border}` }}
        >
          <div className="hue-modal-title">
            {showBack && (
              <button
                className="hue-modal-back"
                style={{ color: theme.textSecondary }}
                onClick={goHome}
              >
                ← Back
              </button>
            )}
            <span>{headerTitle}</span>
          </div>
          <button
            className="hue-btn hue-btn-ghost"
            style={{ color: theme.textSecondary }}
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="hue-modal-body" style={{ background: theme.bgPrimary }}>
          {state.loading || view === null ? (
            <div className="hue-empty" style={{ color: theme.textMuted, padding: 60 }}>
              Loading…
            </div>
          ) : state.error ? (
            <div className="hue-empty" style={{ color: theme.error, padding: 60 }}>
              {state.error}
            </div>
          ) : view === 'install' && state.paths ? (
            <InstallView
              paths={state.paths}
              install={state.install}
              onInstall={async (platforms) => {
                const r = await installHue(platforms);
                if (r.ok) setView('home');
                return r;
              }}
            />
          ) : view === 'home' ? (
            <HomeView
              skills={state.skills}
              loading={state.loading}
              onPreview={goPreview}
              onGenerate={() => setView('generate')}
              onRefresh={refresh}
            />
          ) : view === 'preview' && activeSkill ? (
            <PreviewView skill={activeSkill} />
          ) : view === 'generate' ? (
            <GenerateView />
          ) : null}
        </div>
      </div>
    </div>
  );
}
