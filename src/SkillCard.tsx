import { useTheme, useToast } from './context';
import { buildUsePrompt } from './promptTemplates';
import type { DesignSkill, SkillLocation } from './types';

interface Props {
  skill: DesignSkill;
  onPreview: (skill: DesignSkill) => void;
}

function badgeLabel(loc: SkillLocation): string {
  if (loc.scope === 'project') return `Project · ${loc.projectName ?? '?'}`;
  return loc.platform === 'claude' ? 'Claude' : 'Codex';
}

export function SkillCard({ skill, onPreview }: Props) {
  const theme = useTheme();
  const showToast = useToast();

  const copyUsePrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const prompt = buildUsePrompt(skill.folderName);
    try {
      await navigator.clipboard.writeText(prompt);
      showToast('"Use this skill" prompt copied', 'success');
    } catch {
      showToast('Clipboard write failed', 'error');
    }
  };

  return (
    <div
      className="hue-skill-card"
      style={{ background: theme.bgSecondary, borderColor: theme.border }}
      onClick={() => onPreview(skill)}
    >
      <div className="hue-skill-name-row">
        <div className="hue-skill-name" style={{ color: theme.textPrimary, flex: 1, minWidth: 0 }}>
          {skill.displayName}
        </div>
        <div className="hue-platform-badges" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {skill.locations.map((loc, i) => {
            const isProject = loc.scope === 'project';
            return (
              <span
                key={`${loc.scope}-${loc.platform}-${loc.projectName ?? ''}-${i}`}
                title={isProject ? `In project: ${loc.projectName}` : `Global ${loc.platform === 'claude' ? 'Claude Code' : 'Codex'} skill`}
                style={{
                  display: 'inline-block',
                  fontSize: 10,
                  lineHeight: 1.4,
                  fontWeight: 500,
                  padding: '2px 7px',
                  borderRadius: 999,
                  whiteSpace: 'nowrap',
                  background: isProject ? theme.bgTertiary : 'transparent',
                  color: theme.textMuted,
                  border: `1px solid ${theme.border}`,
                }}
              >
                {badgeLabel(loc)}
              </span>
            );
          })}
        </div>
      </div>

      {skill.philosophy && (
        <div className="hue-skill-philo" style={{ color: theme.textSecondary }}>
          {skill.philosophy}
        </div>
      )}

      <div className="hue-swatches" style={{ display: 'flex', gap: 6 }}>
        {(skill.accentColors.length > 0 ? skill.accentColors : ['#3a3a3a', '#3a3a3a', '#3a3a3a']).slice(0, 3).map((c, i) => (
          <div
            key={i}
            className="hue-swatch"
            title={c}
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: c,
              border: '1px solid rgba(255,255,255,0.08)',
              flex: '0 0 auto',
            }}
          />
        ))}
      </div>

      <div className="hue-skill-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
        <span style={{ color: theme.textMuted, fontFamily: 'monospace', fontSize: 11 }}>
          {skill.displayFont || '—'}
        </span>
        <button
          onClick={copyUsePrompt}
          title='Copy "use this skill" prompt'
          style={{
            background: 'transparent',
            border: 0,
            padding: '4px 6px',
            fontSize: 11,
            fontWeight: 500,
            fontFamily: 'inherit',
            color: theme.textSecondary,
            cursor: 'pointer',
          }}
        >
          Copy prompt
        </button>
      </div>
    </div>
  );
}
