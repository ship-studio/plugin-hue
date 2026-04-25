import { jsxs, jsx, Fragment } from "data:text/javascript,const __R=window.__SHIPSTUDIO_REACT__;const __jsx=(t,p,k)=>__R.createElement(t,k===void 0?p:Object.assign({},p,{key:k}));export const jsx=__jsx;export const jsxs=__jsx;export const Fragment=__R.Fragment;";
import { useState, useMemo, useEffect, useRef, useCallback } from "data:text/javascript,export default window.__SHIPSTUDIO_REACT__;export const useState=window.__SHIPSTUDIO_REACT__.useState;export const useEffect=window.__SHIPSTUDIO_REACT__.useEffect;export const useCallback=window.__SHIPSTUDIO_REACT__.useCallback;export const useMemo=window.__SHIPSTUDIO_REACT__.useMemo;export const useRef=window.__SHIPSTUDIO_REACT__.useRef;export const useContext=window.__SHIPSTUDIO_REACT__.useContext;export const createElement=window.__SHIPSTUDIO_REACT__.createElement;export const Fragment=window.__SHIPSTUDIO_REACT__.Fragment;";
const _w = window;
function usePluginContext() {
  const React = _w.__SHIPSTUDIO_REACT__;
  const CtxRef = _w.__SHIPSTUDIO_PLUGIN_CONTEXT_REF__;
  if (CtxRef && (React == null ? void 0 : React.useContext)) {
    const ctx = React.useContext(CtxRef);
    if (ctx) return ctx;
  }
  const directCtx = _w.__SHIPSTUDIO_PLUGIN_CONTEXT__;
  if (directCtx) return directCtx;
  throw new Error("Plugin context not available.");
}
function useShell() {
  return usePluginContext().shell;
}
function useToast() {
  return usePluginContext().actions.showToast;
}
function useAppActions() {
  return usePluginContext().actions;
}
function useTheme() {
  return usePluginContext().theme;
}
function buildGeneratePrompt({ mode, value, flavors }) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const head = mode === "brand" ? `make a design skill from ${trimmed}` : mode === "url" ? `make a design skill from ${trimmed}` : `make a design skill that feels like: ${trimmed}`;
  if (flavors.length === 0) return head;
  const flavorClause = flavors.length === 1 ? `with a ${flavors[0]} feeling` : `with a ${flavors.slice(0, -1).join(", ")} and ${flavors[flavors.length - 1]} feeling`;
  return `${head} — ${flavorClause}`;
}
function buildUsePrompt(skillName) {
  return `Use the ${skillName} skill for the next UI you build.`;
}
const MODES = [
  {
    value: "brand",
    label: "Brand name",
    placeholder: "e.g. Cursor, Linear, Stripe…",
    hint: "Hue will search the web, find the official site, and analyze the brand."
  },
  {
    value: "url",
    label: "URL",
    placeholder: "e.g. https://cursor.com",
    hint: "Hue inspects the live page (Chrome DevTools if available, fetch otherwise)."
  },
  {
    value: "vibe",
    label: "Vibe",
    placeholder: "e.g. brutalist mono compute protocol — terminal vibes",
    hint: "No brand, just a feeling. Hue invents a fitting design language from your description."
  }
];
const FLAVORS = ["warm", "cool", "minimal", "playful", "editorial", "high-contrast"];
function GenerateView() {
  const theme = useTheme();
  const actions = useAppActions();
  const showToast = useToast();
  const [mode, setMode] = useState("brand");
  const [value, setValue] = useState("");
  const [flavors, setFlavors] = useState(/* @__PURE__ */ new Set());
  const prompt = useMemo(
    () => buildGeneratePrompt({ mode, value, flavors: Array.from(flavors) }),
    [mode, value, flavors]
  );
  const toggleFlavor = (f) => {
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
      showToast("Now paste this into Claude Code or Codex", "success");
    } catch {
      showToast("Clipboard write failed", "error");
    }
  };
  const focusTerminalAndCopy = async () => {
    await copy();
    actions.focusTerminal();
  };
  const activeMode = MODES.find((m) => m.value === mode);
  return /* @__PURE__ */ jsxs("div", { className: "hue-section", style: { flex: 1, overflowY: "auto" }, children: [
    /* @__PURE__ */ jsx("h1", { className: "hue-h1", children: "Generate a design skill" }),
    /* @__PURE__ */ jsx("p", { className: "hue-sub", style: { color: theme.textSecondary }, children: "Build the perfect prompt, copy it, and paste into your Claude Code or Codex session. Hue will do the analysis and write the skill to disk — it'll appear back here when it's done." }),
    /* @__PURE__ */ jsx("div", { className: "hue-mode-tabs", children: MODES.map((m) => /* @__PURE__ */ jsx(
      "button",
      {
        className: "hue-mode-tab",
        "data-active": mode === m.value,
        style: {
          background: mode === m.value ? theme.accent : "transparent",
          color: mode === m.value ? theme.actionText : theme.textSecondary,
          borderColor: theme.border
        },
        onClick: () => setMode(m.value),
        children: m.label
      },
      m.value
    )) }),
    mode === "vibe" ? /* @__PURE__ */ jsx(
      "textarea",
      {
        className: "hue-textarea",
        placeholder: activeMode.placeholder,
        value,
        onChange: (e) => setValue(e.target.value),
        style: {
          background: theme.bgTertiary,
          color: theme.textPrimary,
          borderColor: theme.border
        }
      }
    ) : /* @__PURE__ */ jsx(
      "input",
      {
        className: "hue-input",
        placeholder: activeMode.placeholder,
        value,
        onChange: (e) => setValue(e.target.value),
        style: {
          background: theme.bgTertiary,
          color: theme.textPrimary,
          borderColor: theme.border
        }
      }
    ),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: theme.textMuted, marginTop: 6 }, children: activeMode.hint }),
    /* @__PURE__ */ jsxs("div", { style: { marginTop: 16 }, children: [
      /* @__PURE__ */ jsx("div", { className: "hue-section-title", style: { color: theme.textMuted, marginBottom: 6 }, children: "Optional flavor" }),
      /* @__PURE__ */ jsx("div", { className: "hue-flavor-row", children: FLAVORS.map((f) => /* @__PURE__ */ jsx(
        "button",
        {
          className: "hue-flavor-chip",
          "data-active": flavors.has(f),
          style: {
            background: flavors.has(f) ? theme.accent : "transparent",
            color: flavors.has(f) ? theme.actionText : theme.textSecondary,
            borderColor: theme.border
          },
          onClick: () => toggleFlavor(f),
          children: f
        },
        f
      )) })
    ] }),
    prompt && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: "hue-section-title", style: { color: theme.textMuted, marginTop: 18, marginBottom: 6 }, children: "Prompt" }),
      /* @__PURE__ */ jsx("pre", { className: "hue-pre", style: { background: theme.bgTertiary, color: theme.textPrimary }, children: prompt })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "hue-row", style: { marginTop: 16 }, children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          className: "hue-btn hue-btn-primary",
          style: { background: theme.action, color: theme.actionText },
          onClick: copy,
          disabled: !prompt,
          children: "Copy prompt"
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          className: "hue-btn hue-btn-secondary",
          style: { background: theme.bgTertiary, color: theme.textPrimary, borderColor: theme.border },
          onClick: focusTerminalAndCopy,
          disabled: !prompt,
          children: "Copy + focus terminal"
        }
      )
    ] })
  ] });
}
function badgeLabel(loc) {
  if (loc.scope === "project") return `Project · ${loc.projectName ?? "?"}`;
  return loc.platform === "claude" ? "Claude" : "Codex";
}
function SkillCard({ skill, onPreview }) {
  const theme = useTheme();
  const showToast = useToast();
  const copyUsePrompt = async (e) => {
    e.stopPropagation();
    const prompt = buildUsePrompt(skill.folderName);
    try {
      await navigator.clipboard.writeText(prompt);
      showToast('"Use this skill" prompt copied', "success");
    } catch {
      showToast("Clipboard write failed", "error");
    }
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "hue-skill-card",
      style: { background: theme.bgSecondary, borderColor: theme.border },
      onClick: () => onPreview(skill),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "hue-skill-name-row", children: [
          /* @__PURE__ */ jsx("div", { className: "hue-skill-name", style: { color: theme.textPrimary, flex: 1, minWidth: 0 }, children: skill.displayName }),
          /* @__PURE__ */ jsx("div", { className: "hue-platform-badges", style: { display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }, children: skill.locations.map((loc, i) => {
            const isProject = loc.scope === "project";
            return /* @__PURE__ */ jsx(
              "span",
              {
                title: isProject ? `In project: ${loc.projectName}` : `Global ${loc.platform === "claude" ? "Claude Code" : "Codex"} skill`,
                style: {
                  display: "inline-block",
                  fontSize: 10,
                  lineHeight: 1.4,
                  fontWeight: 500,
                  padding: "2px 7px",
                  borderRadius: 999,
                  whiteSpace: "nowrap",
                  background: isProject ? theme.bgTertiary : "transparent",
                  color: theme.textMuted,
                  border: `1px solid ${theme.border}`
                },
                children: badgeLabel(loc)
              },
              `${loc.scope}-${loc.platform}-${loc.projectName ?? ""}-${i}`
            );
          }) })
        ] }),
        skill.philosophy && /* @__PURE__ */ jsx("div", { className: "hue-skill-philo", style: { color: theme.textSecondary }, children: skill.philosophy }),
        /* @__PURE__ */ jsx("div", { className: "hue-swatches", style: { display: "flex", gap: 6 }, children: (skill.accentColors.length > 0 ? skill.accentColors : ["#3a3a3a", "#3a3a3a", "#3a3a3a"]).slice(0, 3).map((c, i) => /* @__PURE__ */ jsx(
          "div",
          {
            className: "hue-swatch",
            title: c,
            style: {
              width: 22,
              height: 22,
              borderRadius: 6,
              background: c,
              border: "1px solid rgba(255,255,255,0.08)",
              flex: "0 0 auto"
            }
          },
          i
        )) }),
        /* @__PURE__ */ jsxs("div", { className: "hue-skill-meta", style: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11 }, children: [
          /* @__PURE__ */ jsx("span", { style: { color: theme.textMuted, fontFamily: "monospace", fontSize: 11 }, children: skill.displayFont || "—" }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: copyUsePrompt,
              title: 'Copy "use this skill" prompt',
              style: {
                background: "transparent",
                border: 0,
                padding: "4px 6px",
                fontSize: 11,
                fontWeight: 500,
                fontFamily: "inherit",
                color: theme.textSecondary,
                cursor: "pointer"
              },
              children: "Copy prompt"
            }
          )
        ] })
      ]
    }
  );
}
function HomeView({ skills, loading, onPreview, onGenerate, onRefresh }) {
  const theme = useTheme();
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "hue-home-toolbar",
        style: { background: theme.bgPrimary, borderBottomColor: theme.border },
        children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: theme.textSecondary }, children: loading ? "Scanning…" : skills.length === 0 ? "No design skills yet" : `${skills.length} design skill${skills.length === 1 ? "" : "s"}` }),
          /* @__PURE__ */ jsxs("div", { className: "hue-row", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                className: "hue-btn hue-btn-ghost",
                style: { color: theme.textSecondary },
                onClick: onRefresh,
                children: "Refresh"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                className: "hue-btn hue-btn-primary",
                style: { background: theme.action, color: theme.actionText },
                onClick: onGenerate,
                children: "+ New design skill"
              }
            )
          ] })
        ]
      }
    ),
    skills.length === 0 && !loading ? /* @__PURE__ */ jsxs("div", { className: "hue-empty", style: { color: theme.textMuted }, children: [
      /* @__PURE__ */ jsxs("p", { style: { marginBottom: 12 }, children: [
        "No ",
        /* @__PURE__ */ jsx("code", { style: { fontFamily: "monospace" }, children: "*-design" }),
        " skills yet."
      ] }),
      /* @__PURE__ */ jsxs("p", { style: { marginBottom: 16, fontSize: 12 }, children: [
        "Click ",
        /* @__PURE__ */ jsx("strong", { children: "+ New design skill" }),
        " above to get a prompt you can paste into Claude Code or Codex. Hue will analyze the brand and write a new skill — it'll show up here automatically."
      ] })
    ] }) : /* @__PURE__ */ jsx("div", { className: "hue-home-grid", children: skills.map((s) => /* @__PURE__ */ jsx(SkillCard, { skill: s, onPreview }, s.key)) })
  ] });
}
function InstallView({ paths, install, onInstall }) {
  const theme = useTheme();
  const showToast = useToast();
  const [selected, setSelected] = useState(/* @__PURE__ */ new Set());
  const [installing, setInstalling] = useState(false);
  const [output, setOutput] = useState(null);
  useEffect(() => {
    const next = /* @__PURE__ */ new Set();
    if (!install.claude) next.add("claude");
    if (!install.codex && install.claude === false) ;
    setSelected(next);
  }, [install.claude, install.codex]);
  const toggle = (p) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(p)) n.delete(p);
      else n.add(p);
      return n;
    });
  };
  const run = async () => {
    if (selected.size === 0) {
      showToast("Pick at least one platform", "error");
      return;
    }
    setInstalling(true);
    setOutput("Installing…");
    const result = await onInstall(Array.from(selected));
    setOutput(result.output);
    setInstalling(false);
    if (result.ok) showToast("Hue installed", "success");
    else showToast("Install failed — see output", "error");
  };
  return /* @__PURE__ */ jsxs("div", { className: "hue-section", style: { flex: 1 }, children: [
    /* @__PURE__ */ jsx("h1", { className: "hue-h1", children: "Install Hue" }),
    /* @__PURE__ */ jsxs("p", { className: "hue-sub", style: { color: theme.textSecondary }, children: [
      "Hue is a skill for Claude Code and Codex. Once installed, you can ask your AI to ",
      /* @__PURE__ */ jsx("em", { children: '"make a design skill from cursor.com"' }),
      " and it will generate a complete design language — colors, fonts, components, light + dark mode — that future sessions use to build matching UIs."
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "hue-platform-grid", children: [
      /* @__PURE__ */ jsx(
        PlatformCard,
        {
          platform: "claude",
          label: "Claude Code",
          path: `${paths.claudeSkillsDir}/hue`,
          installed: install.claude,
          selected: selected.has("claude"),
          onToggle: () => toggle("claude"),
          theme
        }
      ),
      /* @__PURE__ */ jsx(
        PlatformCard,
        {
          platform: "codex",
          label: "Codex",
          path: `${paths.codexSkillsDir}/hue`,
          installed: install.codex,
          selected: selected.has("codex"),
          onToggle: () => toggle("codex"),
          theme
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "hue-row", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          className: "hue-btn hue-btn-primary",
          style: { background: theme.action, color: theme.actionText },
          onClick: run,
          disabled: installing || selected.size === 0,
          children: installing ? "Installing…" : `Install for ${selected.size || 0} platform${selected.size === 1 ? "" : "s"}`
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "https://hueapp.io",
          onClick: (e) => {
            e.preventDefault();
            window.open("https://hueapp.io", "_blank", "noopener,noreferrer");
          },
          className: "hue-btn hue-btn-ghost",
          style: { color: theme.textSecondary, textDecoration: "none" },
          children: "Learn more →"
        }
      )
    ] }),
    output != null && /* @__PURE__ */ jsx("pre", { className: "hue-pre", style: { background: theme.bgTertiary, color: theme.textPrimary, marginTop: 14 }, children: output })
  ] });
}
function PlatformCard(props) {
  const { label, path, installed, selected, onToggle, theme } = props;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "hue-platform-card",
      "data-state": selected ? "selected" : "idle",
      style: {
        background: theme.bgSecondary,
        borderColor: selected ? theme.accent : theme.border,
        opacity: installed ? 0.6 : 1
      },
      onClick: installed ? void 0 : onToggle,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "hue-platform-name", children: [
          /* @__PURE__ */ jsx("span", { children: label }),
          /* @__PURE__ */ jsx("span", { className: "hue-platform-status", style: { color: installed ? theme.success : theme.textMuted }, children: installed ? "Installed" : selected ? "Selected" : "Click to install" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "hue-platform-path", style: { color: theme.textMuted }, children: path })
      ]
    }
  );
}
const PREVIEW_FILES = {
  bento: "preview.html",
  components: "component-library.html",
  landing: "landing-page.html",
  appScreen: "app-screen.html"
};
const PREVIEW_LABELS = {
  bento: "Bento",
  components: "Components",
  landing: "Landing",
  appScreen: "App Screen"
};
const EMPTY$1 = { loading: true, html: null, error: null, filePath: null };
function usePreviewHtml(skillPath, kind) {
  const shell = useShell();
  const [state, setState] = useState(EMPTY$1);
  useEffect(() => {
    let cancelled = false;
    setState(EMPTY$1);
    const filePath = `${skillPath}/${PREVIEW_FILES[kind]}`;
    shell.exec("sh", ["-c", `cat "${filePath.replace(/"/g, '\\"')}" 2>/dev/null || true`], { timeout: 3e4 }).then((r) => {
      if (cancelled) return;
      if (!r.stdout || !r.stdout.trim()) {
        setState({ loading: false, html: null, error: "File not found or empty.", filePath });
      } else {
        setState({ loading: false, html: r.stdout, error: null, filePath });
      }
    }).catch((err) => {
      if (!cancelled) setState({ loading: false, html: null, error: String(err), filePath });
    });
    return () => {
      cancelled = true;
    };
  }, [shell, skillPath, kind]);
  return state;
}
const TAB_ORDER = ["bento", "components", "landing", "appScreen"];
function PreviewView({ skill }) {
  const theme = useTheme();
  const actions = useAppActions();
  const showToast = useToast();
  const shell = useShell();
  const firstAvailable = useMemo(() => {
    return TAB_ORDER.find((k) => skill.previews[k]) || "bento";
  }, [skill.previews]);
  const [tab, setTab] = useState(firstAvailable);
  const preview = usePreviewHtml(skill.path, tab);
  const filePath = `${skill.path}/${PREVIEW_FILES[tab]}`;
  const exists = skill.previews[tab];
  const openInBrowser = () => {
    actions.openUrl(`file://${filePath}`);
  };
  const revealInFinder = async () => {
    const r = await shell.exec("open", ["-R", filePath]);
    if (r.exit_code !== 0) showToast("Could not reveal file", "error");
  };
  const copyUse = async () => {
    try {
      await navigator.clipboard.writeText(buildUsePrompt(skill.folderName));
      showToast("Prompt copied", "success");
    } catch {
      showToast("Clipboard write failed", "error");
    }
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "hue-preview-tabs",
        style: { background: theme.bgPrimary, borderBottomColor: theme.border },
        children: TAB_ORDER.map((k) => {
          const available = skill.previews[k];
          const active = k === tab;
          return /* @__PURE__ */ jsx(
            "button",
            {
              className: "hue-preview-tab",
              "data-active": active,
              disabled: !available,
              title: available ? "" : "Hue didn't generate this for this skill yet.",
              onClick: () => available && setTab(k),
              style: {
                color: active ? theme.textPrimary : theme.textSecondary,
                borderBottomColor: active ? theme.accent : "transparent",
                background: active ? theme.bgSecondary : "transparent"
              },
              children: PREVIEW_LABELS[k]
            },
            k
          );
        })
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "hue-preview-frame-wrap", children: !exists ? /* @__PURE__ */ jsxs("div", { className: "hue-empty", style: { color: theme.textMuted, padding: 40 }, children: [
      /* @__PURE__ */ jsx("p", { style: { fontWeight: 600, marginBottom: 8 }, children: "This preview wasn't generated." }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 12 }, children: "Hue ships some previews per-skill — try another tab, or ask Hue to regenerate this one." })
    ] }) : preview.loading ? /* @__PURE__ */ jsx("div", { className: "hue-empty", style: { color: theme.textMuted, padding: 40 }, children: "Loading preview…" }) : preview.error || !preview.html ? /* @__PURE__ */ jsx("div", { className: "hue-empty", style: { color: theme.error, padding: 40 }, children: preview.error || "No content" }) : /* @__PURE__ */ jsx(
      "iframe",
      {
        className: "hue-preview-frame",
        title: `${skill.displayName} – ${PREVIEW_LABELS[tab]}`,
        srcDoc: preview.html,
        sandbox: "allow-same-origin allow-scripts"
      }
    ) }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "hue-preview-actions",
        style: { background: theme.bgPrimary, borderTopColor: theme.border },
        children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              className: "hue-btn hue-btn-secondary",
              style: { background: theme.bgTertiary, color: theme.textPrimary, borderColor: theme.border },
              onClick: openInBrowser,
              disabled: !exists,
              children: "Open in browser"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              className: "hue-btn hue-btn-secondary",
              style: { background: theme.bgTertiary, color: theme.textPrimary, borderColor: theme.border },
              onClick: revealInFinder,
              disabled: !exists,
              children: "Reveal in Finder"
            }
          ),
          /* @__PURE__ */ jsx("div", { className: "hue-spacer" }),
          /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: theme.textMuted, fontFamily: "monospace", marginRight: 8 }, children: skill.folderName }),
          /* @__PURE__ */ jsx(
            "button",
            {
              className: "hue-btn hue-btn-primary",
              style: { background: theme.action, color: theme.actionText },
              onClick: copyUse,
              children: 'Copy "use this skill" prompt'
            }
          )
        ]
      }
    )
  ] });
}
function parseYaml(src) {
  const lines = src.split(/\r?\n/);
  const root = {};
  const stack = [{ indent: -1, container: root }];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const noComment = stripInlineComment(raw);
    if (!noComment.trim()) continue;
    const indent = noComment.search(/\S/);
    const trimmed = noComment.slice(indent);
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].container;
    const m = /^([^:]+):\s*(.*)$/.exec(trimmed);
    if (!m) continue;
    const key = m[1].trim();
    const valuePart = m[2].trim();
    if (valuePart === "") {
      const child = {};
      parent[key] = child;
      stack.push({ indent, container: child });
      continue;
    }
    if (valuePart.startsWith("[") && valuePart.endsWith("]")) {
      parent[key] = parseInlineArray(valuePart);
      continue;
    }
    parent[key] = parseScalar(valuePart);
  }
  return root;
}
function stripInlineComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" && !inDouble) inSingle = !inSingle;
    else if (c === '"' && !inSingle) inDouble = !inDouble;
    else if (c === "#" && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}
function parseScalar(s) {
  if (s.startsWith('"') && s.endsWith('"') || s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1);
  }
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null" || s === "~") return "";
  const num = Number(s);
  if (!Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(s)) return num;
  return s;
}
function parseInlineArray(s) {
  const inner = s.slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(",").map((part) => parseScalar(part.trim()));
}
function resolveRef(value, root, refRoot) {
  if (typeof value !== "string") return null;
  const m = /^\{([^}]+)\}$/.exec(value);
  if (!m) return typeof value === "string" ? value : null;
  const path = m[1].split(".");
  for (const start of [refRoot, root].filter(Boolean)) {
    const found = walk(start, path);
    if (found != null) return found;
  }
  return null;
}
function walk(node, path) {
  let cur = node;
  for (const seg of path) {
    if (cur && typeof cur === "object" && !Array.isArray(cur) && seg in cur) {
      cur = cur[seg];
    } else {
      return null;
    }
  }
  if (typeof cur === "string") return cur;
  if (typeof cur === "number") return String(cur);
  return null;
}
function getString(tree, path) {
  let cur = tree;
  for (const seg of path) {
    if (cur && typeof cur === "object" && !Array.isArray(cur)) {
      cur = cur[seg];
    } else {
      return null;
    }
  }
  if (typeof cur === "string") return cur;
  if (typeof cur === "number") return String(cur);
  return null;
}
const HUE_REPO = "https://github.com/dominikmartn/hue";
const EMPTY = {
  loading: true,
  error: null,
  paths: null,
  install: { claude: false, codex: false },
  skills: []
};
function useHueState() {
  const shell = useShell();
  const shellRef = useRef(shell);
  shellRef.current = shell;
  const project = usePluginContext().project;
  const projectRef = useRef(project);
  projectRef.current = project;
  const pathsRef = useRef(null);
  const [state, setState] = useState(EMPTY);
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
    async (platforms) => {
      const paths = pathsRef.current;
      if (!paths) return { ok: false, output: "paths not resolved" };
      const lines = [];
      for (const p of platforms) {
        const target = p === "claude" ? `${paths.claudeSkillsDir}/hue` : `${paths.codexSkillsDir}/hue`;
        const parent = p === "claude" ? paths.claudeSkillsDir : paths.codexSkillsDir;
        lines.push(`$ mkdir -p ${parent}`);
        const mk = await shellRef.current.exec("mkdir", ["-p", parent]);
        if (mk.exit_code !== 0) {
          lines.push(mk.stderr || `mkdir failed (${mk.exit_code})`);
          await refresh();
          return { ok: false, output: lines.join("\n") };
        }
        lines.push(`$ git clone ${HUE_REPO} ${target}`);
        const res = await shellRef.current.exec(
          "git",
          ["clone", "--depth", "1", HUE_REPO, target],
          { timeout: 18e4 }
        );
        lines.push(res.stdout || "");
        lines.push(res.stderr || "");
        if (res.exit_code !== 0) {
          await refresh();
          return { ok: false, output: lines.filter(Boolean).join("\n") };
        }
      }
      await refresh();
      return { ok: true, output: lines.filter(Boolean).join("\n") };
    },
    [refresh]
  );
  return { state, refresh, installHue };
}
async function resolvePaths(shell) {
  const home = await shell.exec("sh", ["-c", 'echo "$HOME"']);
  const homeDir = (home.stdout || "").trim();
  const codexHome = await shell.exec("sh", ["-c", 'echo "${CODEX_HOME:-$HOME/.agents}"']);
  const codexBase = (codexHome.stdout || "").trim();
  return {
    homeDir,
    claudeSkillsDir: `${homeDir}/.claude/skills`,
    codexSkillsDir: `${codexBase}/skills`
  };
}
async function detectInstall(shell, paths) {
  const claude = await dirExists(shell, `${paths.claudeSkillsDir}/hue`);
  const codex = await dirExists(shell, `${paths.codexSkillsDir}/hue`);
  return { claude, codex };
}
async function dirExists(shell, path) {
  const r = await shell.exec("sh", ["-c", `[ -d "${escapeQ(path)}" ] && echo yes || echo no`]);
  return (r.stdout || "").trim() === "yes";
}
async function fileExists(shell, path) {
  const r = await shell.exec("sh", ["-c", `[ -f "${escapeQ(path)}" ] && echo yes || echo no`]);
  return (r.stdout || "").trim() === "yes";
}
async function loadSkills(shell, paths, project) {
  const targets = [
    { base: paths.claudeSkillsDir, scope: "global", platform: "claude", projectName: null, groupId: "global" },
    { base: paths.codexSkillsDir, scope: "global", platform: "codex", projectName: null, groupId: "global" }
  ];
  if (project) {
    targets.push({
      base: `${project.path}/.claude/skills`,
      scope: "project",
      platform: "claude",
      projectName: project.name,
      groupId: `project:${project.path}`
    });
  }
  const found = /* @__PURE__ */ new Map();
  for (const target of targets) {
    const ls = await shell.exec(
      "sh",
      ["-c", `ls -1 "${escapeQ(target.base)}" 2>/dev/null | grep -E -- '-design$' || true`]
    );
    const names = (ls.stdout || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const folderName of names) {
      const path = `${target.base}/${folderName}`;
      if (!await fileExists(shell, `${path}/design-model.yaml`)) continue;
      const realPath = await realpath(shell, path);
      const dedupKey = `${target.groupId}::${realPath}`;
      const existing = found.get(dedupKey);
      const location = {
        scope: target.scope,
        platform: target.platform,
        projectName: target.projectName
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
        previews
      });
    }
  }
  return Array.from(found.values()).sort((a, b) => {
    const aProj = a.locations.some((l) => l.scope === "project") ? 0 : 1;
    const bProj = b.locations.some((l) => l.scope === "project") ? 0 : 1;
    if (aProj !== bProj) return aProj - bProj;
    return a.displayName.toLowerCase().localeCompare(b.displayName.toLowerCase());
  });
}
async function realpath(shell, path) {
  const r = await shell.exec(
    "sh",
    ["-c", `cd "${escapeQ(path)}" 2>/dev/null && pwd -P || echo "${escapeQ(path)}"`]
  );
  return (r.stdout || "").trim() || path;
}
async function loadPreviewAvailability(shell, path) {
  const ls = await shell.exec(
    "sh",
    ["-c", `ls -1 "${escapeQ(path)}" 2>/dev/null || true`]
  );
  const files = new Set((ls.stdout || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean));
  return {
    bento: files.has(PREVIEW_FILES.bento),
    components: files.has(PREVIEW_FILES.components),
    landing: files.has(PREVIEW_FILES.landing),
    appScreen: files.has(PREVIEW_FILES.appScreen)
  };
}
async function loadSkillMeta(shell, path, folderName) {
  const yamlPath = `${path}/design-model.yaml`;
  const r = await shell.exec("sh", ["-c", `cat "${escapeQ(yamlPath)}" 2>/dev/null || true`]);
  const src = r.stdout || "";
  const fallbackName = humanize(folderName.replace(/-design$/, ""));
  if (!src.trim()) {
    return { displayName: fallbackName, accentColors: [], displayFont: null, bodyFont: null, philosophy: null };
  }
  let tree = {};
  try {
    tree = parseYaml(src);
  } catch {
    return { displayName: fallbackName, accentColors: [], displayFont: null, bodyFont: null, philosophy: null };
  }
  const primitives = tree.primitives && typeof tree.primitives === "object" ? tree.primitives : {};
  const primitivesColors = primitives.colors && typeof primitives.colors === "object" ? primitives.colors : {};
  const displayName = getString(tree, ["name"]) || fallbackName;
  const philosophy = getString(tree, ["philosophy"]) || getString(tree, ["description"]);
  const displayFont = getString(tree, ["tokens", "typography", "display", "family"]);
  const bodyFont = getString(tree, ["tokens", "typography", "body", "family"]);
  const candidates = [
    getString(tree, ["tokens", "colors", "dark", "accent"]),
    getString(tree, ["tokens", "colors", "light", "accent"]),
    getString(tree, ["tokens", "colors", "dark", "accent_hover"]),
    getString(tree, ["tokens", "colors", "light", "accent_hover"]),
    getString(tree, ["tokens", "colors", "dark", "accent_2"]),
    getString(tree, ["tokens", "colors", "light", "accent_2"]),
    getString(primitivesColors, ["brand", "500"]),
    getString(primitivesColors, ["brand", "400"]),
    getString(primitivesColors, ["brand", "600"])
  ];
  const resolved = [];
  for (const c of candidates) {
    if (!c) continue;
    let value = c;
    if (c.startsWith("{")) value = resolveRef(c, tree, primitivesColors);
    if (value && /^#[0-9A-Fa-f]{3,8}$/.test(value)) {
      const up = value.toUpperCase();
      if (!resolved.includes(up)) resolved.push(up);
    }
    if (resolved.length >= 3) break;
  }
  if (resolved.length === 0) {
    const brand = primitivesColors.brand;
    if (brand && typeof brand === "object" && !Array.isArray(brand)) {
      for (const v of Object.values(brand)) {
        if (typeof v === "string" && /^#[0-9A-Fa-f]{3,8}$/.test(v)) {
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
    philosophy
  };
}
function escapeQ(s) {
  return s.replace(/"/g, '\\"');
}
function humanize(name2) {
  return name2.split(/[-_]/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}
function HueModal({ onClose }) {
  const theme = useTheme();
  const { state, refresh, installHue } = useHueState();
  const [view, setView] = useState(null);
  const [activeSkill, setActiveSkill] = useState(null);
  useEffect(() => {
    if (state.loading) return;
    if (view !== null) return;
    const anyInstalled = state.install.claude || state.install.codex;
    setView(anyInstalled ? "home" : "install");
  }, [state.loading, state.install.claude, state.install.codex, view]);
  useEffect(() => {
    const handler = (e) => {
      if (e.key !== "Escape") return;
      if (view === "preview" || view === "generate") {
        setView("home");
        setActiveSkill(null);
      } else {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [view, onClose]);
  const goPreview = (skill) => {
    setActiveSkill(skill);
    setView("preview");
  };
  const goHome = () => {
    setActiveSkill(null);
    setView("home");
  };
  const headerTitle = view === "install" ? "Hue · Install" : view === "generate" ? "Hue · Generate" : view === "preview" && activeSkill ? `Hue · ${activeSkill.displayName}` : "Hue";
  const showBack = view === "preview" || view === "generate";
  return /* @__PURE__ */ jsx("div", { className: "hue-modal-overlay", onClick: onClose, children: /* @__PURE__ */ jsxs(
    "div",
    {
      className: "hue-modal",
      style: {
        background: theme.bgPrimary,
        color: theme.textPrimary,
        border: `1px solid ${theme.border}`
      },
      onClick: (e) => e.stopPropagation(),
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: "hue-modal-header",
            style: { background: theme.bgPrimary, borderBottom: `1px solid ${theme.border}` },
            children: [
              /* @__PURE__ */ jsxs("div", { className: "hue-modal-title", children: [
                showBack && /* @__PURE__ */ jsx(
                  "button",
                  {
                    className: "hue-modal-back",
                    style: { color: theme.textSecondary },
                    onClick: goHome,
                    children: "← Back"
                  }
                ),
                /* @__PURE__ */ jsx("span", { children: headerTitle })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  className: "hue-btn hue-btn-ghost",
                  style: { color: theme.textSecondary },
                  onClick: onClose,
                  children: "Close"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "hue-modal-body", style: { background: theme.bgPrimary }, children: state.loading || view === null ? /* @__PURE__ */ jsx("div", { className: "hue-empty", style: { color: theme.textMuted, padding: 60 }, children: "Loading…" }) : state.error ? /* @__PURE__ */ jsx("div", { className: "hue-empty", style: { color: theme.error, padding: 60 }, children: state.error }) : view === "install" && state.paths ? /* @__PURE__ */ jsx(
          InstallView,
          {
            paths: state.paths,
            install: state.install,
            onInstall: async (platforms) => {
              const r = await installHue(platforms);
              if (r.ok) setView("home");
              return r;
            }
          }
        ) : view === "home" ? /* @__PURE__ */ jsx(
          HomeView,
          {
            skills: state.skills,
            loading: state.loading,
            onPreview: goPreview,
            onGenerate: () => setView("generate"),
            onRefresh: refresh
          }
        ) : view === "preview" && activeSkill ? /* @__PURE__ */ jsx(PreviewView, { skill: activeSkill }) : view === "generate" ? /* @__PURE__ */ jsx(GenerateView, {}) : null })
      ]
    }
  ) });
}
const STYLE_ID = "plugin-hue-styles";
const pluginCSS = `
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
function useInjectStyles() {
  useEffect(() => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = pluginCSS;
    document.head.appendChild(style);
    return () => {
      var _a;
      (_a = document.getElementById(STYLE_ID)) == null ? void 0 : _a.remove();
    };
  }, []);
}
function ToolbarButton() {
  const [open, setOpen] = useState(false);
  useInjectStyles();
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => setOpen(true),
        "aria-label": "Hue",
        className: "toolbar-icon-btn",
        children: /* @__PURE__ */ jsxs(
          "svg",
          {
            width: "14",
            height: "14",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: [
              /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "14", height: "14", rx: "3" }),
              /* @__PURE__ */ jsx("rect", { x: "7", y: "7", width: "14", height: "14", rx: "3" })
            ]
          }
        )
      }
    ),
    open && /* @__PURE__ */ jsx(HueModal, { onClose: () => setOpen(false) })
  ] });
}
const name = "Hue";
const slots = {
  toolbar: ToolbarButton
};
function onActivate() {
  console.log("[hue] Plugin activated");
}
function onDeactivate() {
  console.log("[hue] Plugin deactivated");
}
export {
  name,
  onActivate,
  onDeactivate,
  slots
};
