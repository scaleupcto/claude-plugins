// Builds the npm package into package/ (gitignored). Its exports map in package.json points
// into package/, so apps import `<package>/css/…`.
//
// The package keeps the fifth day design system's theme contract (source/fifthday-contract.json,
// a copy of its list of names): css/fonts.css, css/tokens.css and css/theme.css define every name
// on it, so fifth day's components render in this brand. Nothing here depends on fifth day's
// package; only an app that wants its components installs it. Every value comes from
// project/tokens.json. The roles map fifth day's names to this system's roles; the type map in
// design-system.config.json (`fifthday`) says which of this brand's type styles fills each of
// fifth day's type names.
//
// Run with `npm run build:package`. `npm publish` runs it through `prepack`.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, checkSystem, fontFaces, readJson, readText, valueIn } from './roles.mjs';

const OUT = join(ROOT, 'package');
const write = (path, text) => {
  mkdirSync(join(OUT, path, '..'), { recursive: true });
  writeFileSync(join(OUT, path), text);
};

const { tokens, config, themes } = checkSystem();
const pkg = readJson('package.json');
const HEADER = `${config.name} design system ${pkg.version}. Generated from project/tokens.json by scripts/build-package.mjs.`;
const colour = (name, theme = 'light') => valueIn(tokens, name, theme);
const styles = Object.fromEntries(tokens.type.groups.flatMap((g) => g.styles.map((s) => [s.name, { ...s, family: s.family ?? g.family }])));
const style = (name) => {
  if (!styles[name]) throw new Error(`design-system.config.json fifthday.type names ${name}, which project/tokens.json has no type style called`);
  return styles[name];
};
const plain = (family) => Object.fromEntries((tokens[family]?.tokens ?? []).map((t) => [t.name, t.value]));

// ── fifth day's type names, filled from this brand's styles (design-system.config.json) ──
const FD = config.fifthday;
for (const key of ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'label', 'caption']) {
  if (!FD?.type?.[key]?.style) throw new Error(`design-system.config.json fifthday.type.${key}.style is missing`);
}

// ── fifth day's semantic roles, filled from this system's roles ──
// `light` names the role whose value follows the page's theme (light or dark). `reverse` names
// the role whose dark value applies on a reverse surface (.fd-reverse), as in the dark theme.
// null means tokens.css already defines the name on the page (it's a role here too).
const ROLES = {
  bg: { light: 'background', reverse: 'background' },
  surface: { light: 'card', reverse: 'card' },
  'surface-edge': { css: 'inset 0 0 0 1px var(--border)' },
  heading: { light: null, reverse: 'heading' },
  text: { light: 'foreground', reverse: 'foreground' },
  'text-strong': { light: 'heading', reverse: 'heading' },
  'text-muted': { light: 'muted-foreground', reverse: 'muted-foreground' },
  border: { light: null, reverse: 'border' },
  'border-subtle': { light: 'border', reverse: 'border' },
  'border-strong': { light: 'heading', reverse: 'heading' },
  'action-bg': { light: 'primary', reverse: 'primary' },
  'action-fg': { light: 'primary-foreground', reverse: 'primary-foreground' },
  'action-bg-hover': { light: 'primary-hover', reverse: 'primary-hover' },
  'accent-bg': { light: 'highlight', reverse: 'highlight' },
  'accent-fg': { light: 'highlight-foreground', reverse: 'highlight-foreground' },
  'accent-bg-hover': { light: 'accent', reverse: 'accent' },
  link: { light: 'heading', reverse: 'heading' },
  'link-hover': { light: 'primary-hover', reverse: 'primary-hover' },
  danger: { light: 'destructive', reverse: 'destructive' },
  'danger-fg': { light: 'destructive-foreground' },
  focus: { light: 'ring', reverse: 'ring' },
  'focus-gap': { light: 'background', reverse: 'background' },
  'choice-accent': { light: 'primary', reverse: 'primary' },
  'selection-bg': { light: 'accent' },
  'selection-fg': { light: 'accent-foreground' },
  scrim: { light: 'scrim' },
  // Form fields keep their light look on every surface, as in fifth day.
  'field-bg': { light: 'background' },
  'field-fg': { light: 'foreground' },
  'field-placeholder': { light: 'subtle-foreground' },
  'field-border-hover': { light: 'subtle-foreground' },
  'field-focus': { light: 'ring' },
  'field-invalid': { light: 'destructive' },
  'field-disabled-bg': { light: 'muted' },
  'select-chevron': {
    css: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23${colour('heading').replace(/^#/, '').slice(0, 6)}' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
  },
  // Only fifth day's own .fd-logo markup reads these. This brand's Logo switches its artwork instead.
  'logo-face': { light: 'background', reverse: 'background' },
  'logo-line': { light: 'heading', reverse: 'heading' },
  'logo-lift': { light: 'highlight' },
};

// ── css/tokens.css ──
function tokensCss() {
  const themed = [...tokens.color.tokens.map((t) => t.name), ...(tokens.shadow?.tokens ?? []).map((t) => t.name)];
  const lines = [`/* ${HEADER} */`, ''];
  themes.forEach((theme, i) => {
    // .dark is shadcn's and Basecoat's switch; data-theme is the design system's.
    const selector = i === 0 ? ':root,\n[data-theme="light"]' : `[data-theme="${theme}"]${theme === 'dark' ? ',\n.dark' : ''}`;
    lines.push(`${selector} {`, ...themed.map((n) => `  --${n}: ${colour(n, theme)};`), '}', '');
  });

  const fontVar = (family) => `var(--font-${family})`;
  const font = (s, lineHeight) => `${s.fontStyle === 'italic' ? 'italic ' : ''}${s.fontWeight} ${s.fontSize}/${lineHeight ?? s.lineHeight ?? 1.5} ${fontVar(s.family)}`;
  const flat = {
    ...plain('spacing'),
    ...plain('radius'),
    ...Object.fromEntries(Object.entries(tokens.type.families).map(([k, v]) => [`font-${k}`, v])),
    // fifth day's names for the type families.
    'font-display': fontVar(FD.fonts?.display ?? 'sans'),
    'font-body': fontVar(FD.fonts?.body ?? 'sans'),
    ...Object.fromEntries(Object.entries(FD.type).flatMap(([key, t]) => [
      [`text-${key}`, font(style(t.style), t.lineHeight)],
      [`tracking-${key}`, style(t.style).letterSpacing ?? '0'],
    ])),
    ...Object.fromEntries(['display', 'h1', 'h2', 'h3', 'body-lg'].map((key) => [`narrow-${key}`, FD.narrow?.[key] ?? style(FD.type[key].style).fontSize])),
    line: colour('border'),
    'line-subtle': colour('border'),
    'line-strong': colour('heading'),
    'shadow-hairline': `inset 0 0 0 1px ${colour('border')}`,
    'focus-ring': `0 0 0 2px ${colour('background')}, 0 0 0 4px ${colour('ring')}`,
    // Not brand values: the same motion and layout as fifth day.
    'motion-fast': '120ms',
    'motion-base': '200ms',
    'motion-ease': 'cubic-bezier(0.2, 0, 0, 1)',
    'layout-content': '1200px',
    'layout-measure': '65ch',
    'layout-gutter': 'clamp(16px, 5vw, 80px)',
  };
  lines.push(':root {', ...Object.entries(flat).map(([k, v]) => `  --${k}: ${v};`), '}');
  return { css: `${lines.join('\n')}\n`, flat };
}

// ── css/theme.css ──
function themeCss() {
  const value = (role, which, theme) => {
    const spec = ROLES[role];
    if (spec.css) return spec.css;
    const name = spec[which];
    if (name === undefined || name === null) return undefined;
    return theme === 'follow' ? `var(--${name})` : colour(name, theme);
  };
  const block = (selectors, entries, extra = []) =>
    [`${selectors.join(',\n')} {`, ...entries.filter(([, v]) => v !== undefined).map(([k, v]) => `  --${k}: ${v};`), ...extra, '}'].join('\n');
  const roles = Object.keys(ROLES);
  const p = config.prefix;
  return `/* ${HEADER}

   fifth day's semantic roles, so its components render in ${config.name}'s colours. On the page
   they follow the theme (data-theme="light" or "dark"); .fd-light is always the light theme,
   and .fd-reverse is a dark band, with the dark theme's values. */

${block([':root'], roles.map((r) => [r, value(r, 'light', 'follow')]))}

${block(['.fd-light', "[data-surface='light']"], roles.map((r) => [r, ROLES[r].light === null ? colour(r, 'light') : value(r, 'light', 'light')]), ['  color-scheme: light;'])}

${block(['.fd-reverse', "[data-surface='reverse']"], roles.map((r) => [r, value(r, 'reverse', 'dark')]), ['  color-scheme: dark;', '  background: var(--bg);', '  color: var(--text);'])}

/* The Logo component draws both versions; the surface shows one. */
.${p}-logo__reverse { display: none; }
[data-theme='dark'] .${p}-logo__light, .dark .${p}-logo__light, .fd-reverse .${p}-logo__light, [data-surface='reverse'] .${p}-logo__light { display: none; }
[data-theme='dark'] .${p}-logo__reverse, .dark .${p}-logo__reverse, .fd-reverse .${p}-logo__reverse, [data-surface='reverse'] .${p}-logo__reverse { display: block; }
.fd-light .${p}-logo__light, [data-surface='light'] .${p}-logo__light { display: block; }
.fd-light .${p}-logo__reverse, [data-surface='light'] .${p}-logo__reverse { display: none; }
`;
}

// ── src/logo-art.ts, from the logo SVGs ──
function logoArt() {
  const art = (file) => {
    const svg = readText(`project/assets/Logos/${file}`);
    const box = /viewBox="([\d.\s-]+)"/.exec(svg)?.[1].trim().split(/\s+/).map(Number);
    if (!box) throw new Error(`project/assets/Logos/${file} has no viewBox`);
    const body = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
    return { viewBox: box.join(' '), width: box[2], height: box[3], body };
  };
  const geometry = {
    name: config.name,
    prefix: config.prefix,
    lockup: art('lockup.svg'),
    lockupReverse: art('lockup-reverse.svg'),
    mark: art('mark.svg'),
    markReverse: art('mark-reverse.svg'),
  };
  writeFileSync(join(ROOT, 'src/logo-art.ts'), `// Generated from project/assets/Logos by scripts/build-package.mjs. Don't edit by hand.\n\nexport const LOGO_ART = ${JSON.stringify(geometry, null, 2)} as const;\n`);
}

// ── Checks the theme contract ──
function checkContract(tokensText, themeText) {
  const contract = readJson('source/fifthday-contract.json');
  const defined = (css) => new Set([...css.matchAll(/^\s*--([a-z0-9-]+)\s*:/gm)].map((m) => m[1]));
  const blockOf = (css, selector) => {
    const start = css.indexOf(`\n${selector}`);
    return start < 0 ? '' : css.slice(css.indexOf('{', start), css.indexOf('}', start));
  };
  const page = new Set([...defined(tokensText), ...defined(blockOf(themeText, ':root'))]);
  const light = defined(blockOf(themeText, '.fd-light'));
  const reverse = defined(blockOf(themeText, '.fd-reverse'));
  const missing = [
    ...contract.tokens.filter((n) => !page.has(n)).map((n) => `token --${n}`),
    ...contract.roles.light.filter((n) => !page.has(n)).map((n) => `page role --${n}`),
    ...contract.roles.light.filter((n) => !light.has(n)).map((n) => `.fd-light role --${n}`),
    ...contract.roles.reverse.filter((n) => !reverse.has(n)).map((n) => `.fd-reverse role --${n}`),
  ];
  if (missing.length) throw new Error(`The package breaks fifth day's theme contract (v${contract.version}). Missing:\n  ${missing.join('\n  ')}`);
  return contract;
}

// ── The build ──
rmSync(OUT, { recursive: true, force: true });

const { css: tokensText, flat } = tokensCss();
const themeText = themeCss();
const contract = checkContract(tokensText, themeText);
const fontsText = `/* ${HEADER} Self-hosted fonts; their licences are in fonts/. */\n\n${fontFaces(tokens, '../')}\n`;

const components = readText('project/components/bundle.css');
write('css/fonts.css', fontsText);
write('css/tokens.css', tokensText);
write('css/theme.css', themeText);
write('css/components.css', components);
// Everything for a project in this brand, in one file. Apps that use fifth day's components load
// fonts.css, tokens.css and theme.css instead, with fifth day's base.css and components.css.
write(
  `css/${config.slug}.css`,
  `/* ${HEADER} */\n\n${[fontsText.replaceAll("url('../fonts/", "url('./fonts/"), tokensText, themeText, components].join('\n')}`,
);

write('tokens/tokens.json', `${JSON.stringify(tokens, null, 1)}\n`);
write('tokens/tokens.mjs', `// ${HEADER}\n\nexport const tokens = ${JSON.stringify(flat, null, 2)};\n\nexport default tokens;\n`);

// Fonts: under fonts/ for fonts.css, and under css/fonts/ for the one-file stylesheet.
if (existsSync(join(ROOT, 'project/fonts'))) {
  cpSync(join(ROOT, 'project/fonts'), join(OUT, 'fonts'), { recursive: true });
  cpSync(join(ROOT, 'project/fonts'), join(OUT, 'css/fonts'), { recursive: true });
}

// Assets, under fifth day's file names.
if (!existsSync(join(ROOT, 'source/rasters'))) throw new Error('source/rasters/ is missing: run scripts/build-icons.py (see README.md)');
cpSync(join(ROOT, 'source/rasters/icons'), join(OUT, 'assets/icons'), { recursive: true });
cpSync(join(ROOT, 'source/rasters/logo'), join(OUT, 'assets/logo'), { recursive: true });
cpSync(join(ROOT, 'project/assets/Logos/favicon-32.svg'), join(OUT, 'assets/icons/favicon.svg'));
cpSync(join(ROOT, 'project/assets/Logos/app-icon-512.svg'), join(OUT, 'assets/icons/app-icon.svg'));
for (const file of readdirSync(join(ROOT, 'project/assets/Logos')).filter((f) => f.endsWith('.svg'))) {
  cpSync(join(ROOT, 'project/assets/Logos', file), join(OUT, `assets/logo/${config.slug}-${file}`));
}
// The Lucide icons the components use, with the heading colour baked in.
for (const file of readdirSync(join(ROOT, 'project/assets/Icons')).filter((f) => f.endsWith('.svg'))) {
  cpSync(join(ROOT, 'project/assets/Icons', file), join(OUT, 'assets/ui-icons', file));
}

// The Logo component.
logoArt();
await build({
  entryPoints: [join(ROOT, 'src/index.ts')],
  outfile: join(OUT, 'lib/index.js'),
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2020',
  jsx: 'automatic',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  logLevel: 'warning',
});
execFileSync(join(ROOT, 'node_modules/.bin/tsc'), ['-p', join(ROOT, 'tsconfig.build.json')], { stdio: 'inherit' });

console.log(`Wrote package/: fifth day's theme contract v${contract.version} holds (${contract.tokens.length} tokens, ${contract.roles.light.length} roles)`);
