import { useTheme } from './context';
import { SkillCard } from './SkillCard';
import type { DesignSkill } from './types';

interface Props {
  skills: DesignSkill[];
  loading: boolean;
  onPreview: (skill: DesignSkill) => void;
  onGenerate: () => void;
  onRefresh: () => void;
}

export function HomeView({ skills, loading, onPreview, onGenerate, onRefresh }: Props) {
  const theme = useTheme();

  return (
    <>
      <div
        className="hue-home-toolbar"
        style={{ background: theme.bgPrimary, borderBottomColor: theme.border }}
      >
        <div style={{ fontSize: 12, color: theme.textSecondary }}>
          {loading
            ? 'Scanning…'
            : skills.length === 0
              ? 'No design skills yet'
              : `${skills.length} design skill${skills.length === 1 ? '' : 's'}`}
        </div>
        <div className="hue-row">
          <button
            className="hue-btn hue-btn-ghost"
            style={{ color: theme.textSecondary }}
            onClick={onRefresh}
          >
            Refresh
          </button>
          <button
            className="hue-btn hue-btn-primary"
            style={{ background: theme.action, color: theme.actionText }}
            onClick={onGenerate}
          >
            + New design skill
          </button>
        </div>
      </div>

      {skills.length === 0 && !loading ? (
        <div className="hue-empty" style={{ color: theme.textMuted }}>
          <p style={{ marginBottom: 12 }}>
            No <code style={{ fontFamily: 'monospace' }}>*-design</code> skills yet.
          </p>
          <p style={{ marginBottom: 16, fontSize: 12 }}>
            Click <strong>+ New design skill</strong> above to get a prompt you can paste into Claude Code or Codex.
            Hue will analyze the brand and write a new skill — it'll show up here automatically.
          </p>
        </div>
      ) : (
        <div className="hue-home-grid">
          {skills.map((s) => (
            <SkillCard key={s.key} skill={s} onPreview={onPreview} />
          ))}
        </div>
      )}
    </>
  );
}
