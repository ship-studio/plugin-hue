import { useMemo, useState } from 'react';
import { useAppActions, useShell, useTheme, useToast } from './context';
import { buildUsePrompt } from './promptTemplates';
import type { DesignSkill, PreviewKind } from './types';
import { PREVIEW_FILES, PREVIEW_LABELS } from './types';
import { usePreviewHtml } from './usePreviewHtml';

interface Props {
  skill: DesignSkill;
}

const TAB_ORDER: PreviewKind[] = ['bento', 'components', 'landing', 'appScreen'];

export function PreviewView({ skill }: Props) {
  const theme = useTheme();
  const actions = useAppActions();
  const showToast = useToast();
  const shell = useShell();

  const firstAvailable = useMemo<PreviewKind>(() => {
    return TAB_ORDER.find((k) => skill.previews[k]) || 'bento';
  }, [skill.previews]);

  const [tab, setTab] = useState<PreviewKind>(firstAvailable);
  const preview = usePreviewHtml(skill.path, tab);

  const filePath = `${skill.path}/${PREVIEW_FILES[tab]}`;
  const exists = skill.previews[tab];

  const openInBrowser = () => {
    actions.openUrl(`file://${filePath}`);
  };

  const revealInFinder = async () => {
    const r = await shell.exec('open', ['-R', filePath]);
    if (r.exit_code !== 0) showToast('Could not reveal file', 'error');
  };

  const copyUse = async () => {
    try {
      await navigator.clipboard.writeText(buildUsePrompt(skill.folderName));
      showToast('Prompt copied', 'success');
    } catch {
      showToast('Clipboard write failed', 'error');
    }
  };

  return (
    <>
      <div
        className="hue-preview-tabs"
        style={{ background: theme.bgPrimary, borderBottomColor: theme.border }}
      >
        {TAB_ORDER.map((k) => {
          const available = skill.previews[k];
          const active = k === tab;
          return (
            <button
              key={k}
              className="hue-preview-tab"
              data-active={active}
              disabled={!available}
              title={available ? '' : "Hue didn't generate this for this skill yet."}
              onClick={() => available && setTab(k)}
              style={{
                color: active ? theme.textPrimary : theme.textSecondary,
                borderBottomColor: active ? theme.accent : 'transparent',
                background: active ? theme.bgSecondary : 'transparent',
              }}
            >
              {PREVIEW_LABELS[k]}
            </button>
          );
        })}
      </div>

      <div className="hue-preview-frame-wrap">
        {!exists ? (
          <div className="hue-empty" style={{ color: theme.textMuted, padding: 40 }}>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>This preview wasn't generated.</p>
            <p style={{ fontSize: 12 }}>
              Hue ships some previews per-skill — try another tab, or ask Hue to regenerate this one.
            </p>
          </div>
        ) : preview.loading ? (
          <div className="hue-empty" style={{ color: theme.textMuted, padding: 40 }}>
            Loading preview…
          </div>
        ) : preview.error || !preview.html ? (
          <div className="hue-empty" style={{ color: theme.error, padding: 40 }}>
            {preview.error || 'No content'}
          </div>
        ) : (
          <iframe
            className="hue-preview-frame"
            title={`${skill.displayName} – ${PREVIEW_LABELS[tab]}`}
            srcDoc={preview.html}
            sandbox="allow-same-origin allow-scripts"
          />
        )}
      </div>

      <div
        className="hue-preview-actions"
        style={{ background: theme.bgPrimary, borderTopColor: theme.border }}
      >
        <button
          className="hue-btn hue-btn-secondary"
          style={{ background: theme.bgTertiary, color: theme.textPrimary, borderColor: theme.border }}
          onClick={openInBrowser}
          disabled={!exists}
        >
          Open in browser
        </button>
        <button
          className="hue-btn hue-btn-secondary"
          style={{ background: theme.bgTertiary, color: theme.textPrimary, borderColor: theme.border }}
          onClick={revealInFinder}
          disabled={!exists}
        >
          Reveal in Finder
        </button>
        <div className="hue-spacer" />
        <span style={{ fontSize: 11, color: theme.textMuted, fontFamily: 'monospace', marginRight: 8 }}>
          {skill.folderName}
        </span>
        <button
          className="hue-btn hue-btn-primary"
          style={{ background: theme.action, color: theme.actionText }}
          onClick={copyUse}
        >
          Copy "use this skill" prompt
        </button>
      </div>
    </>
  );
}
