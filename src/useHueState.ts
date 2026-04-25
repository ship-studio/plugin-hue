import { useCallback, useEffect, useRef, useState } from 'react';
import { usePluginContext, useShell } from './context';
import type {
  DesignSkill,
  InstallStatus,
  Platform,
  PlatformPaths,
  PreviewAvailability,
  SkillLocation,
  SkillScope,
} from './types';
import { PREVIEW_FILES } from './types';
import { getString, parseYaml, resolveRef, type YamlNode } from './yamlParser';

const HUE_REPO = 'https://github.com/dominikmartn/hue';

interface HueState {
  loading: boolean;
  error: string | null;
  paths: PlatformPaths | null;
  install: InstallStatus;
  skills: DesignSkill[];
}

const EMPTY: HueState = {
  loading: true,
  error: null,
  paths: null,
  install: { claude: false, codex: false },
  skills: [],
};

export function useHueState() {
  // Host context returns a fresh `shell` object each render — capture via ref so
  // refresh/installHue can stay stable and the mount effect fires exactly once.
  const shell = useShell();
  const shellRef = useRef(shell);
  shellRef.current = shell;
  const project = usePluginContext().project;
  const projectRef = useRef(project);
  projectRef.current = project;
  const pathsRef = useRef<PlatformPaths | null>(null);

  const [state, setState] = useState<HueState>(EMPTY);

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const paths = await resolvePaths(shellRef.current);
      pathsRef.current = paths;
      const install = await detectInstall(shellRef.current, paths);
      const skills = await loadSkills(shellRef.current, paths, projectRef.current);
      setState({ loading: false, error: null, paths, install, skills });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: String(err) }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const installHue = useCallback(
    async (platforms: Platform[]): Promise<{ ok: boolean; output: string }> => {
      const paths = pathsRef.current;
      if (!paths) return { ok: false, output: 'paths not resolved' };
      const lines: string[] = [];
      for (const p of platforms) {
        const target = p === 'claude'
          ? `${paths.claudeSkillsDir}/hue`
          : `${paths.codexSkillsDir}/hue`;
        const parent = p === 'claude' ? paths.claudeSkillsDir : paths.codexSkillsDir;
        lines.push(`$ mkdir -p ${parent}`);
        const mk = await shellRef.current.exec('mkdir', ['-p', parent]);
        if (mk.exit_code !== 0) {
          lines.push(mk.stderr || `mkdir failed (${mk.exit_code})`);
          await refresh();
          return { ok: false, output: lines.join('\n') };
        }
        lines.push(`$ git clone ${HUE_REPO} ${target}`);
        const res = await shellRef.current.exec(
          'git',
          ['clone', '--depth', '1', HUE_REPO, target],
          { timeout: 180_000 }
        );
        lines.push(res.stdout || '');
        lines.push(res.stderr || '');
        if (res.exit_code !== 0) {
          await refresh();
          return { ok: false, output: lines.filter(Boolean).join('\n') };
        }
      }
      await refresh();
      return { ok: true, output: lines.filter(Boolean).join('\n') };
    },
    [refresh]
  );

  return { state, refresh, installHue };
}

async function resolvePaths(shell: ReturnType<typeof useShell>): Promise<PlatformPaths> {
  const home = await shell.exec('sh', ['-c', 'echo "$HOME"']);
  const homeDir = (home.stdout || '').trim();
  const codexHome = await shell.exec('sh', ['-c', 'echo "${CODEX_HOME:-$HOME/.agents}"']);
  const codexBase = (codexHome.stdout || '').trim();
  return {
    homeDir,
    claudeSkillsDir: `${homeDir}/.claude/skills`,
    codexSkillsDir: `${codexBase}/skills`,
  };
}

async function detectInstall(
  shell: ReturnType<typeof useShell>,
  paths: PlatformPaths
): Promise<InstallStatus> {
  const claude = await dirExists(shell, `${paths.claudeSkillsDir}/hue`);
  const codex = await dirExists(shell, `${paths.codexSkillsDir}/hue`);
  return { claude, codex };
}

async function dirExists(shell: ReturnType<typeof useShell>, path: string): Promise<boolean> {
  const r = await shell.exec('sh', ['-c', `[ -d "${escapeQ(path)}" ] && echo yes || echo no`]);
  return (r.stdout || '').trim() === 'yes';
}

async function fileExists(shell: ReturnType<typeof useShell>, path: string): Promise<boolean> {
  const r = await shell.exec('sh', ['-c', `[ -f "${escapeQ(path)}" ] && echo yes || echo no`]);
  return (r.stdout || '').trim() === 'yes';
}

interface ScanTarget {
  base: string;
  scope: SkillScope;
  platform: Platform;
  projectName: string | null;
  // Stable ID for de-dup grouping. Global scope groups Claude+Codex together
  // (they share `~/.claude/skills` and `~/.agents/skills` for the same folder name).
  // Project scope keeps each project separate.
  groupId: string;
}

async function loadSkills(
  shell: ReturnType<typeof useShell>,
  paths: PlatformPaths,
  project: { name: string; path: string } | null
): Promise<DesignSkill[]> {
  const targets: ScanTarget[] = [
    { base: paths.claudeSkillsDir, scope: 'global', platform: 'claude', projectName: null, groupId: 'global' },
    { base: paths.codexSkillsDir, scope: 'global', platform: 'codex', projectName: null, groupId: 'global' },
  ];
  if (project) {
    // Project-local Claude skills (the canonical Claude Code location for project skills).
    // Codex project-local skills are not a documented convention yet — skip until we have a real path.
    targets.push({
      base: `${project.path}/.claude/skills`,
      scope: 'project',
      platform: 'claude',
      projectName: project.name,
      groupId: `project:${project.path}`,
    });
  }

  const found = new Map<string, DesignSkill>();

  for (const target of targets) {
    const ls = await shell.exec(
      'sh',
      ['-c', `ls -1 "${escapeQ(target.base)}" 2>/dev/null | grep -E -- '-design$' || true`]
    );
    const names = (ls.stdout || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (const folderName of names) {
      const path = `${target.base}/${folderName}`;
      // Resolve symlinks so Claude→Codex symlink farms (~/.claude/skills/foo → ~/.agents/skills/foo)
      // don't show up twice. realpath-based dedup happens below.
      if (!(await fileExists(shell, `${path}/design-model.yaml`))) continue;
      const realPath = await realpath(shell, path);

      const dedupKey = `${target.groupId}::${realPath}`;
      const existing = found.get(dedupKey);
      const location: SkillLocation = {
        scope: target.scope,
        platform: target.platform,
        projectName: target.projectName,
      };

      if (existing) {
        if (!existing.locations.some(
          (l) => l.scope === location.scope && l.platform === location.platform && l.projectName === location.projectName
        )) {
          existing.locations.push(location);
        }
        continue;
      }

      const previews = await loadPreviewAvailability(shell, realPath);
      const meta = await loadSkillMeta(shell, realPath, folderName);

      found.set(dedupKey, {
        folderName,
        displayName: meta.displayName,
        path: realPath,
        key: dedupKey,
        locations: [location],
        accentColors: meta.accentColors,
        displayFont: meta.displayFont,
        bodyFont: meta.bodyFont,
        philosophy: meta.philosophy,
        previews,
      });
    }
  }

  return Array.from(found.values()).sort((a, b) => {
    // Project skills first (most relevant to current work), then global, alphabetical within each
    const aProj = a.locations.some((l) => l.scope === 'project') ? 0 : 1;
    const bProj = b.locations.some((l) => l.scope === 'project') ? 0 : 1;
    if (aProj !== bProj) return aProj - bProj;
    return a.displayName.toLowerCase().localeCompare(b.displayName.toLowerCase());
  });
}

async function realpath(shell: ReturnType<typeof useShell>, path: string): Promise<string> {
  // `realpath` exists on macOS/Linux but with different flags. `cd … && pwd -P` is portable.
  const r = await shell.exec(
    'sh',
    ['-c', `cd "${escapeQ(path)}" 2>/dev/null && pwd -P || echo "${escapeQ(path)}"`]
  );
  return (r.stdout || '').trim() || path;
}

async function loadPreviewAvailability(
  shell: ReturnType<typeof useShell>,
  path: string
): Promise<PreviewAvailability> {
  const ls = await shell.exec(
    'sh',
    ['-c', `ls -1 "${escapeQ(path)}" 2>/dev/null || true`]
  );
  const files = new Set((ls.stdout || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean));
  return {
    bento: files.has(PREVIEW_FILES.bento),
    components: files.has(PREVIEW_FILES.components),
    landing: files.has(PREVIEW_FILES.landing),
    appScreen: files.has(PREVIEW_FILES.appScreen),
  };
}

async function loadSkillMeta(
  shell: ReturnType<typeof useShell>,
  path: string,
  folderName: string
): Promise<{
  displayName: string;
  accentColors: string[];
  displayFont: string | null;
  bodyFont: string | null;
  philosophy: string | null;
}> {
  const yamlPath = `${path}/design-model.yaml`;
  const r = await shell.exec('sh', ['-c', `cat "${escapeQ(yamlPath)}" 2>/dev/null || true`]);
  const src = r.stdout || '';
  const fallbackName = humanize(folderName.replace(/-design$/, ''));
  if (!src.trim()) {
    return { displayName: fallbackName, accentColors: [], displayFont: null, bodyFont: null, philosophy: null };
  }

  let tree: Record<string, YamlNode> = {};
  try {
    tree = parseYaml(src);
  } catch {
    return { displayName: fallbackName, accentColors: [], displayFont: null, bodyFont: null, philosophy: null };
  }

  const primitives = (tree.primitives && typeof tree.primitives === 'object') ? tree.primitives as Record<string, YamlNode> : {};
  // Hue references like "{brand.400}" are relative to primitives.colors, not primitives itself
  const primitivesColors = (primitives.colors && typeof primitives.colors === 'object')
    ? primitives.colors as Record<string, YamlNode>
    : {};

  const displayName = getString(tree, ['name']) || fallbackName;
  const philosophy = getString(tree, ['philosophy']) || getString(tree, ['description']);
  const displayFont = getString(tree, ['tokens', 'typography', 'display', 'family']);
  const bodyFont = getString(tree, ['tokens', 'typography', 'body', 'family']);

  // Accent colors — try dark and light tokens (resolving references), plus brand-shade fallbacks
  const candidates: (string | null)[] = [
    getString(tree, ['tokens', 'colors', 'dark', 'accent']),
    getString(tree, ['tokens', 'colors', 'light', 'accent']),
    getString(tree, ['tokens', 'colors', 'dark', 'accent_hover']),
    getString(tree, ['tokens', 'colors', 'light', 'accent_hover']),
    getString(tree, ['tokens', 'colors', 'dark', 'accent_2']),
    getString(tree, ['tokens', 'colors', 'light', 'accent_2']),
    getString(primitivesColors, ['brand', '500']),
    getString(primitivesColors, ['brand', '400']),
    getString(primitivesColors, ['brand', '600']),
  ];

  const resolved: string[] = [];
  for (const c of candidates) {
    if (!c) continue;
    let value: string | null = c;
    if (c.startsWith('{')) value = resolveRef(c, tree, primitivesColors);
    if (value && /^#[0-9A-Fa-f]{3,8}$/.test(value)) {
      const up = value.toUpperCase();
      if (!resolved.includes(up)) resolved.push(up);
    }
    if (resolved.length >= 3) break;
  }

  // Last-ditch fallback: scrape any hex value out of primitives.colors.brand
  if (resolved.length === 0) {
    const brand = primitivesColors.brand;
    if (brand && typeof brand === 'object' && !Array.isArray(brand)) {
      for (const v of Object.values(brand)) {
        if (typeof v === 'string' && /^#[0-9A-Fa-f]{3,8}$/.test(v)) {
          const up = v.toUpperCase();
          if (!resolved.includes(up)) resolved.push(up);
          if (resolved.length >= 3) break;
        }
      }
    }
  }

  return {
    displayName,
    accentColors: resolved,
    displayFont,
    bodyFont,
    philosophy,
  };
}

function escapeQ(s: string): string {
  return s.replace(/"/g, '\\"');
}

function humanize(name: string): string {
  return name
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
