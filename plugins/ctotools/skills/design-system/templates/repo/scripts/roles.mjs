// The names every brand defines, and the checks both builds run.
//
// The components (project/components/bundle.css), the site and the package read only these
// names, never a brand's own palette (ink, sun, forest …). So a brand restyles everything by
// giving each role a light and a dark value in project/tokens.json. Most are shadcn's names, so
// Basecoat UI and shadcn/ui read the same tokens.css.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = new URL('..', import.meta.url).pathname;
export const readText = (path) => readFileSync(join(ROOT, path), 'utf8');
export const readJson = (path) => JSON.parse(readText(path));

/** Colour roles: each has a light and a dark value, or one value for both. */
export const COLOUR_ROLES = [
  // Grounds and text (shadcn)
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'heading',
  // Actions (shadcn, plus hovers)
  'primary', 'primary-foreground', 'primary-hover',
  'secondary', 'secondary-foreground', 'secondary-hover',
  'muted', 'muted-foreground', 'subtle-foreground',
  'accent', 'accent-foreground', 'accent-border',
  // The brand's one accent colour, for thin indicators and fills: never body text.
  'highlight', 'highlight-foreground',
  // Status
  'destructive', 'destructive-foreground', 'destructive-hover',
  'destructive-surface', 'destructive-border', 'destructive-text',
  'success',
  // Lines and focus (shadcn)
  'border', 'input', 'ring',
  // Controls
  'track', 'thumb', 'scrim',
  'avatar-1', 'avatar-2', 'avatar-3', 'avatar-foreground',
  // Charts and the sidebar (shadcn)
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
  'sidebar', 'sidebar-foreground', 'sidebar-muted-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
  'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
];
export const SHADOW_ROLES = ['shadow-overlay', 'shadow-knob', 'shadow-handle'];
export const RADIUS_ROLES = ['radius', 'radius-xs', 'radius-sm', 'radius-md', 'radius-ring', 'radius-full'];
// fifth day's spacing names: space-N is N x 4px.
export const SPACING_ROLES = ['space-1', 'space-2', 'space-3', 'space-4', 'space-5', 'space-6', 'space-7', 'space-8', 'space-10', 'space-12', 'space-14', 'space-18', 'space-20'];
export const FAMILY_ROLES = ['sans', 'mono'];
/** The logo files every brand has, in project/assets/Logos. A name ending -reverse is drawn for the dark ground. */
export const LOGOS = ['lockup.svg', 'lockup-reverse.svg', 'mark.svg', 'mark-reverse.svg', 'favicon-16.svg', 'favicon-32.svg', 'app-icon-180.svg', 'app-icon-512.svg'];

/** Checks project/ against the roles and returns what the builds need. Throws with every problem at once. */
export function checkSystem() {
  const tokens = readJson('project/tokens.json');
  const config = readJson('design-system.config.json');
  const problems = [];

  const themes = (tokens.color?.themes ?? []).map((t) => t.id);
  if (themes[0] !== 'light' || themes[1] !== 'dark') problems.push('color.themes must be light, then dark');

  const colours = new Map((tokens.color?.tokens ?? []).map((t) => [t.name, t.value]));
  for (const name of COLOUR_ROLES) {
    const value = colours.get(name);
    if (value === undefined) problems.push(`colour role ${name} is missing`);
    else if (typeof value === 'object' && !value.light) problems.push(`colour role ${name} needs a light value`);
  }
  const names = (family) => new Set((tokens[family]?.tokens ?? []).map((t) => t.name));
  for (const [family, required] of [['shadow', SHADOW_ROLES], ['radius', RADIUS_ROLES], ['spacing', SPACING_ROLES]]) {
    const have = names(family);
    for (const name of required) if (!have.has(name)) problems.push(`${family} token ${name} is missing`);
  }
  for (const key of FAMILY_ROLES) if (!tokens.type?.families?.[key]) problems.push(`type.families.${key} is missing`);

  // Every name in the shared --name namespace is used once (the artifact drops duplicates).
  const seen = new Set();
  for (const [family, value] of Object.entries(tokens)) {
    if (family === 'type' || !Array.isArray(value?.tokens)) continue;
    for (const t of value.tokens) {
      if (seen.has(t.name)) problems.push(`token ${t.name} is defined twice`);
      seen.add(t.name);
    }
  }

  // The components read only roles, the other token families and their own custom properties.
  const bundle = readText('project/components/bundle.css');
  const allowed = new Set([
    ...COLOUR_ROLES, ...seen,
    ...Object.keys(tokens.type?.families ?? {}).map((k) => `font-${k}`),
  ]);
  // --value is the slider's fill, which the page sets on the input.
  const own = new Set(['value', ...[...bundle.matchAll(/(?:^|[;{\s"])--([a-z0-9-]+)\s*:/gm)].map((m) => m[1])]);
  const palette = new Set([...colours.keys()].filter((n) => !COLOUR_ROLES.includes(n)));
  for (const [, name] of bundle.matchAll(/var\(--([a-z0-9-]+)/g)) {
    if (palette.has(name)) problems.push(`bundle.css reads the palette colour --${name}: use a role instead`);
    else if (!allowed.has(name) && !own.has(name)) problems.push(`bundle.css reads --${name}, which no token defines`);
  }
  if (/#[0-9a-f]{3,8}\b/i.test(bundle.replace(/\/\*[\s\S]*?\*\//g, ''))) problems.push('bundle.css has a raw hex colour: use a role');

  for (const [key, value] of Object.entries(config)) if (typeof value === 'string' && value.includes('{{')) problems.push(`design-system.config.json ${key} is still a placeholder`);

  if (problems.length) throw new Error(`project/ doesn't keep the roles in scripts/roles.mjs:\n  ${[...new Set(problems)].join('\n  ')}`);
  return { tokens, config, themes };
}

/** A colour or shadow token's value in a theme. A plain string is the same in both. */
export function valueIn(tokens, name, theme) {
  const all = [...tokens.color.tokens, ...(tokens.shadow?.tokens ?? [])];
  const token = all.find((t) => t.name === name);
  if (!token) throw new Error(`project/tokens.json has no colour or shadow called ${name}`);
  const value = typeof token.value === 'string' ? token.value : (token.value[theme] ?? token.value.light);
  const alias = /^\{(.+)\}$/.exec(value);
  return alias ? valueIn(tokens, alias[1], theme) : value;
}

/** @font-face rules for tokens.json type.fonts, with urls from `base` (e.g. "/project/" or "../"). */
export function fontFaces(tokens, base) {
  return (tokens.type?.fonts ?? []).filter((f) => f.file).map((f) => {
    const file = f.file.includes('/') ? f.file : `fonts/${f.file}`;
    return [
      '@font-face {',
      `  font-family: '${f.family}';`,
      `  font-style: ${f.style ?? 'normal'};`,
      `  font-weight: ${f.weight ?? '400'};`,
      '  font-display: swap;',
      `  src: url('${base}${file}') format('${/\.woff2$/.test(file) ? 'woff2' : /\.woff$/.test(file) ? 'woff' : /\.otf$/.test(file) ? 'opentype' : 'truetype'}');`,
      ...(f.unicodeRange ? [`  unicode-range: ${f.unicodeRange};`] : []),
      '}',
    ].join('\n');
  }).join('\n\n');
}
