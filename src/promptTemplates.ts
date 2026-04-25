export type GenerateMode = 'brand' | 'url' | 'vibe';

export interface GenerateOptions {
  mode: GenerateMode;
  value: string;
  flavors: string[];
}

export function buildGeneratePrompt({ mode, value, flavors }: GenerateOptions): string {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const head =
    mode === 'brand' ? `make a design skill from ${trimmed}` :
    mode === 'url'   ? `make a design skill from ${trimmed}` :
                       `make a design skill that feels like: ${trimmed}`;

  if (flavors.length === 0) return head;
  const flavorClause = flavors.length === 1
    ? `with a ${flavors[0]} feeling`
    : `with a ${flavors.slice(0, -1).join(', ')} and ${flavors[flavors.length - 1]} feeling`;
  return `${head} — ${flavorClause}`;
}

export function buildUsePrompt(skillName: string): string {
  return `Use the ${skillName} skill for the next UI you build.`;
}

export type RemixDirection = 'warmer' | 'cooler' | 'more minimal' | 'more playful' | 'more contrast' | 'softer';

export function buildRemixPrompt(skillName: string, direction: RemixDirection | string): string {
  return `Update the ${skillName} skill to be ${direction}. Apply the change surgically — preserve everything that isn't explicitly being changed, and regenerate the preview HTML files.`;
}
