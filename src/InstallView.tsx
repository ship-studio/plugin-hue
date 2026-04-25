import { useEffect, useState } from 'react';
import { useTheme, useToast } from './context';
import type { InstallStatus, Platform, PlatformPaths } from './types';

interface Props {
  paths: PlatformPaths;
  install: InstallStatus;
  onInstall: (platforms: Platform[]) => Promise<{ ok: boolean; output: string }>;
}

export function InstallView({ paths, install, onInstall }: Props) {
  const theme = useTheme();
  const showToast = useToast();
  const [selected, setSelected] = useState<Set<Platform>>(new Set());
  const [installing, setInstalling] = useState(false);
  const [output, setOutput] = useState<string | null>(null);

  // Default selection: pick whichever platforms are NOT already installed and whose parent dir suggests usage
  useEffect(() => {
    const next = new Set<Platform>();
    if (!install.claude) next.add('claude');
    if (!install.codex && install.claude === false) {
      // If neither is installed, default to Claude only — don't surprise users with Codex
    }
    setSelected(next);
  }, [install.claude, install.codex]);

  const toggle = (p: Platform) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(p)) n.delete(p);
      else n.add(p);
      return n;
    });
  };

  const run = async () => {
    if (selected.size === 0) {
      showToast('Pick at least one platform', 'error');
      return;
    }
    setInstalling(true);
    setOutput('Installing…');
    const result = await onInstall(Array.from(selected));
    setOutput(result.output);
    setInstalling(false);
    if (result.ok) showToast('Hue installed', 'success');
    else showToast('Install failed — see output', 'error');
  };

  return (
    <div className="hue-section" style={{ flex: 1 }}>
      <h1 className="hue-h1">Install Hue</h1>
      <p className="hue-sub" style={{ color: theme.textSecondary }}>
        Hue is a skill for Claude Code and Codex. Once installed, you can ask your AI to <em>"make a design skill from cursor.com"</em> and it will generate a complete design language — colors, fonts, components, light + dark mode — that future sessions use to build matching UIs.
      </p>

      <div className="hue-platform-grid">
        <PlatformCard
          platform="claude"
          label="Claude Code"
          path={`${paths.claudeSkillsDir}/hue`}
          installed={install.claude}
          selected={selected.has('claude')}
          onToggle={() => toggle('claude')}
          theme={theme}
        />
        <PlatformCard
          platform="codex"
          label="Codex"
          path={`${paths.codexSkillsDir}/hue`}
          installed={install.codex}
          selected={selected.has('codex')}
          onToggle={() => toggle('codex')}
          theme={theme}
        />
      </div>

      <div className="hue-row">
        <button
          className="hue-btn hue-btn-primary"
          style={{ background: theme.action, color: theme.actionText }}
          onClick={run}
          disabled={installing || selected.size === 0}
        >
          {installing ? 'Installing…' : `Install for ${selected.size || 0} platform${selected.size === 1 ? '' : 's'}`}
        </button>
        <a
          href="https://hueapp.io"
          onClick={(e) => {
            e.preventDefault();
            // openUrl is on actions but we don't have it here — let the host's anchor handler take it
            window.open('https://hueapp.io', '_blank', 'noopener,noreferrer');
          }}
          className="hue-btn hue-btn-ghost"
          style={{ color: theme.textSecondary, textDecoration: 'none' }}
        >
          Learn more →
        </a>
      </div>

      {output != null && (
        <pre className="hue-pre" style={{ background: theme.bgTertiary, color: theme.textPrimary, marginTop: 14 }}>
          {output}
        </pre>
      )}
    </div>
  );
}

function PlatformCard(props: {
  platform: Platform;
  label: string;
  path: string;
  installed: boolean;
  selected: boolean;
  onToggle: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  theme: any;
}) {
  const { label, path, installed, selected, onToggle, theme } = props;
  return (
    <div
      className="hue-platform-card"
      data-state={selected ? 'selected' : 'idle'}
      style={{
        background: theme.bgSecondary,
        borderColor: selected ? theme.accent : theme.border,
        opacity: installed ? 0.6 : 1,
      }}
      onClick={installed ? undefined : onToggle}
    >
      <div className="hue-platform-name">
        <span>{label}</span>
        <span className="hue-platform-status" style={{ color: installed ? theme.success : theme.textMuted }}>
          {installed ? 'Installed' : selected ? 'Selected' : 'Click to install'}
        </span>
      </div>
      <div className="hue-platform-path" style={{ color: theme.textMuted }}>
        {path}
      </div>
    </div>
  );
}
