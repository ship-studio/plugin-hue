export interface PluginContextValue {
  pluginId: string;
  project: {
    name: string;
    path: string;
    currentBranch: string;
    hasUncommittedChanges: boolean;
  } | null;
  actions: {
    showToast: (message: string, type?: 'success' | 'error') => void;
    refreshGitStatus: () => void;
    refreshBranches: () => void;
    focusTerminal: () => void;
    openUrl: (url: string) => void;
  };
  shell: {
    exec: (
      command: string,
      args: string[],
      options?: { timeout?: number }
    ) => Promise<{ stdout: string; stderr: string; exit_code: number }>;
  };
  storage: {
    read: () => Promise<Record<string, unknown>>;
    write: (data: Record<string, unknown>) => Promise<void>;
  };
  invoke: {
    call: <T = unknown>(command: string, args?: Record<string, unknown>) => Promise<T>;
  };
  theme: {
    bgPrimary: string;
    bgSecondary: string;
    bgTertiary: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    accent: string;
    accentHover: string;
    action: string;
    actionHover: string;
    actionText: string;
    error: string;
    success: string;
  };
}

export type Platform = 'claude' | 'codex';
export type SkillScope = 'global' | 'project';

export interface PlatformPaths {
  claudeSkillsDir: string;   // ~/.claude/skills
  codexSkillsDir: string;    // ~/.agents/skills (or $CODEX_HOME/skills)
  homeDir: string;
}

export interface InstallStatus {
  claude: boolean;
  codex: boolean;
}

export interface SkillLocation {
  scope: SkillScope;
  platform: Platform;
  /** Project name when scope === 'project', else null */
  projectName: string | null;
}

export interface DesignSkill {
  /** Folder name, e.g. "ridge-design" */
  folderName: string;
  /** Display name, e.g. "Ridge" — pulled from design-model.yaml or derived from folder */
  displayName: string;
  /** Absolute path to the skill folder */
  path: string;
  /** Stable de-dupe key combining scope + platform + folder name */
  key: string;
  /** All locations this skill exists in (a global skill may be installed for both Claude and Codex) */
  locations: SkillLocation[];
  /** Resolved accent colors (hex) — best-effort extraction from design-model.yaml */
  accentColors: string[];
  /** Display font family name */
  displayFont: string | null;
  /** Body font family name */
  bodyFont: string | null;
  /** Short description / philosophy */
  philosophy: string | null;
  /** Which preview files exist on disk */
  previews: PreviewAvailability;
}

export interface PreviewAvailability {
  bento: boolean;            // preview.html
  components: boolean;       // component-library.html
  landing: boolean;          // landing-page.html
  appScreen: boolean;        // app-screen.html
}

export type PreviewKind = 'bento' | 'components' | 'landing' | 'appScreen';

export const PREVIEW_FILES: Record<PreviewKind, string> = {
  bento: 'preview.html',
  components: 'component-library.html',
  landing: 'landing-page.html',
  appScreen: 'app-screen.html',
};

export const PREVIEW_LABELS: Record<PreviewKind, string> = {
  bento: 'Bento',
  components: 'Components',
  landing: 'Landing',
  appScreen: 'App Screen',
};

export type View = 'install' | 'home' | 'preview' | 'generate';
