# Hue · Ship Studio plugin

The hand-holding UI around [**Hue**](https://hueapp.io) — Dominik Martn's open-source skill that turns any brand into a complete design system your AI assistant can build with.

This plugin doesn't replace Hue. It *escorts* the user through it. Most people who'd benefit from Hue never realize it:
- exists,
- needs to be installed via `git clone` to a specific dotfile path,
- is triggered by a magic phrase inside Claude Code or Codex,
- writes four standalone HTML previews to disk that nobody opens.

Drop this in your toolbar and all four of those problems disappear.

---

## What it does

| If you... | The plugin... |
|---|---|
| Don't have Hue installed | Detects it, picks the right path for Claude Code and/or Codex, runs `git clone` for you with live output |
| Want to make a new design skill | Gives you a form (brand / URL / vibe) plus flavor chips, copies the perfect prompt to your clipboard, focuses your terminal |
| Already have `*-design` skills on disk | Lists every one — global *and* the current project's `.claude/skills` — with accent swatches and font name parsed from the skill's `design-model.yaml` |
| Want to see what a skill actually looks like | Renders `preview.html`, `component-library.html`, `landing-page.html`, and `app-screen.html` inline in tabs (sandboxed `srcdoc` iframe — no `file://` cross-origin pain) |
| Want to use a skill in your next AI session | One-click prompt copy: *"Use the {name}-design skill for the next UI you build."* |
| Need to see the file on disk | Reveal in Finder + Open in Browser, one click each |

It also tags each skill with where it lives — `Project · <name>` for skills inside your current project's `.claude/skills/`, plain `Claude` / `Codex` for global ones — and de-dupes across symlinked Claude↔Codex skill farms.

## Install

In Ship Studio: **Plugin Manager → Install from GitHub →** paste this repo's URL.

Or, if you're hacking on it locally: **Plugin Manager → Link Dev Plugin →** pick the cloned folder.

## Develop

```bash
npm install
npm run build       # produces dist/index.js
npm run dev         # watch mode
```

> Ship Studio installs plugins by cloning the repo as-is — it does **not** run `npm install` or `npm run build`. Always commit `dist/index.js` after a build, otherwise users get a *"Plugin bundle not found"* error. `dist/` is intentionally **not** in `.gitignore`.

## Architecture

Single toolbar slot. One modal that switches between four views based on state:

| View | Trigger | What it does |
|---|---|---|
| `InstallView` | Hue not installed | Per-platform install with checkboxes and live `git clone` output |
| `HomeView` | Hue installed | Skill grid + "+ New design skill" CTA + Refresh |
| `PreviewView` | Click a skill card | Tabbed iframe viewer for the four Hue HTML outputs |
| `GenerateView` | "+ New design skill" | Form + flavor chips → assembled prompt → clipboard |

All filesystem work goes through `shell.exec` (the plugin SDK doesn't expose direct fs access). The YAML parser is hand-rolled at ~140 lines because shipping `js-yaml` would more than triple the bundle's IPC payload — it handles enough YAML to extract everything Hue actually emits, including `{brand.400}`-style references resolved against `primitives.colors` (verified against all 17 example skills in the Hue repo).

## Credit

**Hue is built by [Dominik Martn](https://github.com/dominikmartn).** Site: [hueapp.io](https://hueapp.io). Source: [github.com/dominikmartn/hue](https://github.com/dominikmartn/hue). Licensed MIT.

This plugin is just the visible shell around Dominik's work — none of the design-language analysis, generation, or preview rendering happens here. Hue does it all inside your AI session and writes the artifacts to disk; the plugin reads them back and surfaces them in the Ship Studio UI.

If you like Hue, give it a star. If you generate cool design skills with it, share them.

## License

MIT.
