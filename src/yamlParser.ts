/**
 * Tolerant YAML subset parser for Hue's design-model.yaml.
 *
 * Supports:
 *   - key: value (string, number, boolean)
 *   - nested maps via indentation (2-space)
 *   - inline arrays: [a, b, c]
 *   - quoted strings (single or double)
 *   - "{a.b.c}" reference values are kept as raw strings; resolveRef() walks them
 *
 * Does NOT support: anchors/refs, multi-line strings, complex flow syntax.
 * Falls back to returning whatever it managed to parse before any error.
 */

export type YamlNode = string | number | boolean | YamlNode[] | { [k: string]: YamlNode };

export function parseYaml(src: string): Record<string, YamlNode> {
  const lines = src.split(/\r?\n/);
  const root: Record<string, YamlNode> = {};
  // Stack entries: { indent, container }
  const stack: { indent: number; container: Record<string, YamlNode> }[] = [{ indent: -1, container: root }];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    // Strip comments (best-effort — ignores '#' inside quoted strings, but those are rare in this YAML)
    const noComment = stripInlineComment(raw);
    if (!noComment.trim()) continue;

    const indent = noComment.search(/\S/);
    const trimmed = noComment.slice(indent);

    // Pop stack to current indent
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].container;

    // Match "key: value" or "key:"
    const m = /^([^:]+):\s*(.*)$/.exec(trimmed);
    if (!m) continue;
    const key = m[1].trim();
    const valuePart = m[2].trim();

    if (valuePart === '') {
      // Container — could become map or list (lists not used at top level in Hue YAML, but we accept inline arrays)
      const child: Record<string, YamlNode> = {};
      parent[key] = child;
      stack.push({ indent, container: child });
      continue;
    }

    // Inline array
    if (valuePart.startsWith('[') && valuePart.endsWith(']')) {
      parent[key] = parseInlineArray(valuePart);
      continue;
    }

    parent[key] = parseScalar(valuePart);
  }

  return root;
}

function stripInlineComment(line: string): string {
  // Naive — strips ' #...' (space then hash) to avoid breaking "#hex" colors.
  // Hue's YAML doesn't put trailing comments on hex lines, so this is safe in practice.
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" && !inDouble) inSingle = !inSingle;
    else if (c === '"' && !inSingle) inDouble = !inDouble;
    else if (c === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseScalar(s: string): YamlNode {
  // Trim any trailing comment-like tail (already stripped by caller, but be safe)
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return '';
  const num = Number(s);
  if (!Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(s)) return num;
  return s;
}

function parseInlineArray(s: string): YamlNode[] {
  const inner = s.slice(1, -1).trim();
  if (!inner) return [];
  // Split on commas not inside braces/brackets — Hue arrays are flat, so a simple split works
  return inner.split(',').map((part) => parseScalar(part.trim()));
}

/**
 * Resolve a "{a.b.c}" reference against the root tree.
 * Returns null if the reference can't be resolved.
 */
export function resolveRef(value: unknown, root: Record<string, YamlNode>, refRoot?: Record<string, YamlNode>): string | null {
  if (typeof value !== 'string') return null;
  const m = /^\{([^}]+)\}$/.exec(value);
  if (!m) return typeof value === 'string' ? value : null;
  const path = m[1].split('.');
  // Try refRoot first (e.g. primitives.colors), then full root
  for (const start of [refRoot, root].filter(Boolean) as Record<string, YamlNode>[]) {
    const found = walk(start, path);
    if (found != null) return found;
  }
  return null;
}

function walk(node: YamlNode, path: string[]): string | null {
  let cur: YamlNode = node;
  for (const seg of path) {
    if (cur && typeof cur === 'object' && !Array.isArray(cur) && seg in cur) {
      cur = (cur as Record<string, YamlNode>)[seg];
    } else {
      return null;
    }
  }
  if (typeof cur === 'string') return cur;
  if (typeof cur === 'number') return String(cur);
  return null;
}

/** Safe accessor: tree.a.b.c → string or null */
export function getString(tree: YamlNode | undefined, path: string[]): string | null {
  let cur: YamlNode | undefined = tree;
  for (const seg of path) {
    if (cur && typeof cur === 'object' && !Array.isArray(cur)) {
      cur = (cur as Record<string, YamlNode>)[seg];
    } else {
      return null;
    }
  }
  if (typeof cur === 'string') return cur;
  if (typeof cur === 'number') return String(cur);
  return null;
}
