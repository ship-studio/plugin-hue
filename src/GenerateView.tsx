import { useMemo, useState } from 'react';
import { useAppActions, useTheme, useToast } from './context';
import { buildGeneratePrompt, type GenerateMode } from './promptTemplates';

const MODES: { value: GenerateMode; label: string; placeholder: string; hint: string }[] = [
  {
    value: 'brand',
    label: 'Brand name',
    placeholder: 'e.g. Cursor, Linear, Stripe…',
    hint: 'Hue will search the web, find the official site, and analyze the brand.',
  },
  {
    value: 'url',
    label: 'URL',
    placeholder: 'e.g. https://cursor.com',
    hint: 'Hue inspects the live page (Chrome DevTools if available, fetch otherwise).',
  },
  {
    value: 'vibe',
    label: 'Vibe',
    placeholder: 'e.g. brutalist mono compute protocol — terminal vibes',
    hint: 'No brand, just a feeling. Hue invents a fitting design language from your description.',
  },
];

const FLAVORS = ['warm', 'cool', 'minimal', 'playful', 'editorial', 'high-contrast'];

export function GenerateView() {
  const theme = useTheme();
  const actions = useAppActions();
  const showToast = useToast();
  const [mode, setMode] = useState<GenerateMode>('brand');
  const [value, setValue] = useState('');
  const [flavors, setFlavors] = useState<Set<string>>(new Set());

  const prompt = useMemo(
    () => buildGeneratePrompt({ mode, value, flavors: Array.from(flavors) }),
    [mode, value, flavors]
  );

  const toggleFlavor = (f: string) => {
    setFlavors((s) => {
      const n = new Set(s);
      if (n.has(f)) n.delete(f);
      else n.add(f);
      return n;
    });
  };

  const copy = async () => {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt);
      showToast('Now paste this into Claude Code or Codex', 'success');
    } catch {
      showToast('Clipboard write failed', 'error');
    }
  };

  const focusTerminalAndCopy = async () => {
    await copy();
    actions.focusTerminal();
  };

  const activeMode = MODES.find((m) => m.value === mode)!;

  return (
    <div className="hue-section" style={{ flex: 1, overflowY: 'auto' }}>
      <h1 className="hue-h1">Generate a design skill</h1>
      <p className="hue-sub" style={{ color: theme.textSecondary }}>
        Build the perfect prompt, copy it, and paste into your Claude Code or Codex session. Hue will do the analysis and write the skill to disk — it'll appear back here when it's done.
      </p>

      <div className="hue-mode-tabs">
        {MODES.map((m) => (
          <button
            key={m.value}
            className="hue-mode-tab"
            data-active={mode === m.value}
            style={{
              background: mode === m.value ? theme.accent : 'transparent',
              color: mode === m.value ? theme.actionText : theme.textSecondary,
              borderColor: theme.border,
            }}
            onClick={() => setMode(m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'vibe' ? (
        <textarea
          className="hue-textarea"
          placeholder={activeMode.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          style={{
            background: theme.bgTertiary,
            color: theme.textPrimary,
            borderColor: theme.border,
          }}
        />
      ) : (
        <input
          className="hue-input"
          placeholder={activeMode.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          style={{
            background: theme.bgTertiary,
            color: theme.textPrimary,
            borderColor: theme.border,
          }}
        />
      )}
      <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 6 }}>{activeMode.hint}</div>

      <div style={{ marginTop: 16 }}>
        <div className="hue-section-title" style={{ color: theme.textMuted, marginBottom: 6 }}>
          Optional flavor
        </div>
        <div className="hue-flavor-row">
          {FLAVORS.map((f) => (
            <button
              key={f}
              className="hue-flavor-chip"
              data-active={flavors.has(f)}
              style={{
                background: flavors.has(f) ? theme.accent : 'transparent',
                color: flavors.has(f) ? theme.actionText : theme.textSecondary,
                borderColor: theme.border,
              }}
              onClick={() => toggleFlavor(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {prompt && (
        <>
          <div className="hue-section-title" style={{ color: theme.textMuted, marginTop: 18, marginBottom: 6 }}>
            Prompt
          </div>
          <pre className="hue-pre" style={{ background: theme.bgTertiary, color: theme.textPrimary }}>
            {prompt}
          </pre>
        </>
      )}

      <div className="hue-row" style={{ marginTop: 16 }}>
        <button
          className="hue-btn hue-btn-primary"
          style={{ background: theme.action, color: theme.actionText }}
          onClick={copy}
          disabled={!prompt}
        >
          Copy prompt
        </button>
        <button
          className="hue-btn hue-btn-secondary"
          style={{ background: theme.bgTertiary, color: theme.textPrimary, borderColor: theme.border }}
          onClick={focusTerminalAndCopy}
          disabled={!prompt}
        >
          Copy + focus terminal
        </button>
      </div>
    </div>
  );
}
