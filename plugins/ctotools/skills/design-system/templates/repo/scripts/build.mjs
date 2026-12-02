// Builds the design system's site from project/ (the Claude Design System files) into dist/:
// index.html, tokens.css, fonts.css, one standalone page per component preview, and a copy of
// project/ so tokens.json, bundle.css, the fonts and the assets have stable URLs.
//
// Open dist/index.html through a local server (`npm run serve`), or deploy dist/ as it is.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { ROOT, checkSystem, fontFaces, readText, valueIn } from './roles.mjs';

const SRC = join(ROOT, 'project');
const OUT = join(ROOT, 'dist');

const { tokens, config, themes } = checkSystem();
const read = (p) => readText(`project/${p}`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = (s) => marked.parse(s);
const inline = (s) => md(s ?? '').replace(/^<p>|<\/p>\n?$/g, '');

const index = JSON.parse(read('design-system.json'));
const name = index.title ?? config.name;
const prefix = config.prefix;
const ROBOTS = '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">';
const ICON = '<link rel="icon" href="/favicon.svg" type="image/svg+xml">';
const FONTS = `<link rel="stylesheet" href="/fonts.css">${config.googleFontsUrl ? `\n<link rel="stylesheet" href="${esc(config.googleFontsUrl)}">` : ''}`;

// Asset uploads are referenced as /_blob/<id> inside the artifact; here they are plain files.
const blobPaths = {};
for (const group of Object.values(index.assetGroups ?? {})) {
  for (const file of Object.values(group.files ?? {})) {
    blobPaths[file.blob] = `/project/assets/${group.name}/${file.name}`;
  }
}
const resolveBlobs = (html) => html
  .replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => blobPaths[id] ?? m)
  // Before the first upload, previews name assets by path.
  .replace(/\{\{blob:([^}]+)\}\}/g, (m, path) => `/project/assets/${path}`);

// ── tokens.css, laid out as the Design System type compiles it ──
const themedValue = (t, theme) => {
  const v = typeof t.value === 'string' ? t.value : (t.value[theme] ?? t.value[themes[0]]);
  return v.replace(/^\{(.+)\}$/, 'var(--$1)');
};
function compileTokens() {
  const lines = [`/* ${name} — generated from tokens.json */`];
  const themed = [...tokens.color.tokens, ...(tokens.shadow?.tokens ?? [])];
  themes.forEach((theme, i) => {
    lines.push(`${i === 0 ? ':root, ' : ''}[data-theme="${theme}"] {`, ...themed.map((t) => `  --${t.name}: ${themedValue(t, theme)};`), '}');
  });
  const plainFamilies = Object.entries(tokens).filter(([k, v]) => !['color', 'type', 'shadow', 'meta'].includes(k) && v?.tokens);
  lines.push(':root {');
  for (const [, fam] of plainFamilies) for (const t of fam.tokens) lines.push(`  --${t.name}: ${t.value};`);
  for (const [key, stack] of Object.entries(tokens.type.families)) lines.push(`  --font-${key}: ${stack};`);
  lines.push('}');
  for (const group of tokens.type.groups) {
    for (const s of group.styles) {
      const fam = s.family ?? group.family;
      lines.push(`.${s.name} { font-family: var(--font-${fam}); font-size: ${s.fontSize}; line-height: ${s.lineHeight ?? 'normal'}; font-weight: ${s.fontWeight}${s.letterSpacing ? `; letter-spacing: ${s.letterSpacing}` : ''}${s.fontStyle ? `; font-style: ${s.fontStyle}` : ''}; }`);
    }
  }
  return lines.join('\n') + '\n';
}

// ── components ──
const GROUP_ORDER = ['Actions', 'Forms', 'Navigation', 'Data display', 'Feedback', 'Overlays', 'Layout'];
function readComponents() {
  const dir = join(SRC, 'components');
  const comps = [];
  for (const comp of readdirSync(dir)) {
    if (!statSync(join(dir, comp)).isDirectory() || !existsSync(join(dir, comp, 'preview.html'))) continue;
    const preview = read(`components/${comp}/preview.html`);
    const marker = /^<!--\s*@dsCard([^>]*)-->/.exec(preview)?.[1] ?? '';
    const attr = (k) => new RegExp(`${k}="([^"]*)"`).exec(marker)?.[1];
    const height = Number(/height=(\d+)/.exec(marker)?.[1] ?? 120);
    let readme = '';
    try { readme = read(`components/${comp}/README.md`).replace(/^# .*\n+/, ''); } catch { /* the cover has none */ }
    comps.push({ name: comp, group: attr('group') ?? 'Other', subtitle: attr('subtitle'), height, preview, readme });
  }
  const rank = (g) => (GROUP_ORDER.includes(g) ? GROUP_ORDER.indexOf(g) : GROUP_ORDER.length);
  return comps.sort((a, b) => rank(a.group) - rank(b.group) || a.name.localeCompare(b.name));
}

// Previews follow the theme of the page that frames them (?theme=dark). Frames load the clean
// URL (/components/Button): servers redirect Button.html to it and drop the query on the way.
const THEME_FROM_QUERY = `<script>{const t=new URLSearchParams(location.search).get('theme');if(t)document.documentElement.dataset.theme=t;}</script>`;

function previewPage(c) {
  const body = resolveBlobs(c.preview.replace(/^<!--[^>]*-->\n?/, ''));
  return `<!doctype html>
<html lang="en-GB" data-theme="${themes[0]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${ROBOTS}
<title>${esc(c.name)} · ${esc(name)}</title>
${ICON}
${FONTS}
<link rel="stylesheet" href="/tokens.css">
<link rel="stylesheet" href="/project/components/bundle.css">
${THEME_FROM_QUERY}
</head>
<body>
${body}
</body>
</html>
`;
}

// ── the site ──
function luminance(hex) {
  const m = /^#([0-9a-f]{6})/i.exec(hex);
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

function colourSection() {
  const values = (t) => themes.map((th) => themedValue(t, th));
  const brand = tokens.color.tokens.filter((t) => typeof t.value === 'string');
  const semantic = tokens.color.tokens.filter((t) => typeof t.value !== 'string');
  const row = (t) => {
    const vs = values(t);
    const contrast = luminance(vs[0]) == null ? '' : `${ratio(vs[0], '#ffffff').toFixed(1)}:1`;
    return `<li class="swatch">
  <span class="chips">${vs.map((v, i) => `<span class="chip" style="background:${esc(v)}" title="${esc(themes[i])}"></span>`).filter((_, i) => i === 0 || typeof t.value !== 'string').join('')}</span>
  <span class="swatch__name"><code>${esc(t.name)}</code><span class="swatch__value">${typeof t.value === 'string' ? esc(vs[0]) : vs.map((v, i) => `${esc(themes[i])} ${esc(v)}`).join(' · ')}</span></span>
  <span class="swatch__ratio" title="Contrast of the ${esc(themes[0])} value against white">${contrast}</span>
  <span class="swatch__usage">${inline(t.usage)}</span>
</li>`;
  };
  return `<h3 class="subhead">Brand palette</h3><ul class="swatches">${brand.map(row).join('\n')}</ul>
<h3 class="subhead">Roles · ${themes.map(esc).join(' / ')}</h3><ul class="swatches">${semantic.map(row).join('\n')}</ul>`;
}

function typeSection() {
  return tokens.type.groups.map((g) => `<h3 class="subhead">${esc(g.name)} · <code>${esc(g.family)}</code></h3>
<ul class="specimens">${g.styles.map((s) => `<li class="specimen">
  <div class="specimen__sample ${esc(s.name)}">${esc(s.sample ?? s.name)}</div>
  <div class="specimen__meta"><code>${esc(s.name)}</code> <span>${esc(s.fontSize)}${s.lineHeight ? ` / ${esc(s.lineHeight)}` : ''} · ${esc(s.fontWeight)}${s.letterSpacing ? ` · ${esc(s.letterSpacing)}` : ''}</span></div>
  <p class="specimen__usage">${inline(s.usage)}</p>
</li>`).join('\n')}</ul>`).join('\n');
}

function scaleSection(family, render) {
  if (!tokens[family]?.tokens) return '';
  return `<table class="scale"><tbody>${tokens[family].tokens.map((t) => `<tr>
  <td class="scale__demo">${render(t)}</td>
  <td><code>${esc(t.name)}</code></td>
  <td class="scale__value">${esc(t.value)}</td>
  <td class="scale__usage">${inline(t.usage)}</td>
</tr>`).join('\n')}</tbody></table>`;
}

// Logos named -reverse are drawn for the dark ground: the dark theme's background.
const reverseGround = valueIn(tokens, 'background', 'dark');
const lightGround = valueIn(tokens, 'background', 'light');
// The groups in the index, then any folder under project/assets that isn't uploaded yet.
const assetDirs = existsSync(join(SRC, 'assets')) ? readdirSync(join(SRC, 'assets')).filter((d) => statSync(join(SRC, 'assets', d)).isDirectory()) : [];
const assetGroups = [...(index.groups ?? []), ...assetDirs.filter((d) => !(index.groups ?? []).includes(d))];
const groupFiles = (gName) => {
  const recorded = index.assetGroups?.[gName]?.order ?? [];
  const onDisk = existsSync(join(SRC, 'assets', gName)) ? readdirSync(join(SRC, 'assets', gName)).filter((f) => !/^(README\.md|\..*)$/.test(f)).sort() : [];
  return [...recorded, ...onDisk.filter((f) => !recorded.includes(f))];
};
function assetsSection() {
  return assetGroups.map((gName) => {
    const g = index.assetGroups?.[gName] ?? {};
    let readme = '';
    try { readme = read(`assets/${gName}/README.md`).replace(/^# .*\n+/, ''); } catch { /* optional */ }
    const kind = { Logos: 'asset--logo', Icons: 'asset--icon' }[gName] ?? 'asset--photo';
    const tiles = groupFiles(gName).map((n) => {
      const size = g.files?.[n]?.size ?? statSync(join(SRC, 'assets', gName, n)).size;
      const ground = gName === 'Logos' && /-reverse\.[a-z]+$/.test(n) ? reverseGround : gName === 'Logos' ? lightGround : 'var(--muted)';
      return `<figure class="asset ${kind}">
  <div class="asset__frame" style="background:${ground}"><img src="/project/assets/${esc(gName)}/${esc(n)}" alt="${esc(n)}" loading="lazy"></div>
  <figcaption><a href="/project/assets/${esc(gName)}/${esc(n)}" download>${esc(n)}</a><span>${size < 1024 ? `${size} B` : `${Math.round(size / 1024)} KB`}</span></figcaption>
</figure>`;
    }).join('\n');
    return `<section id="assets-${gName.toLowerCase()}" class="block">
  <h2 class="block__title">${esc(gName)}</h2>
  <div class="prose">${md(readme)}</div>
  <div class="assets">${tiles}</div>
</section>`;
  }).join('\n');
}

function componentsSection(cards) {
  const groups = [...new Set(cards.map((c) => c.group))];
  return `<p class="lede">Static CSS components. Load <code>tokens.css</code> and <code>bundle.css</code>, wrap a region in <code>.${esc(prefix)}-root</code>, then copy the markup from a preview. Use the theme switch above to see each in dark.</p>
${groups.map((g) => `<h3 class="group-label">${esc(g)}</h3>
${cards.filter((c) => c.group === g).map((c) => `<article id="${c.name}" class="component">
  <header class="component__head"><h3>${esc(c.name)}</h3>${c.subtitle ? `<span>${esc(c.subtitle)}</span>` : ''}<a href="/components/${c.name}">Open preview</a></header>
  <iframe class="component__frame" data-src="/components/${c.name}" title="${esc(c.name)} preview" style="height:${c.height}px" loading="lazy"></iframe>
  <div class="prose component__doc">${md(c.readme)}</div>
</article>`).join('\n')}`).join('\n')}`;
}

function site(comps) {
  const cards = comps.filter((c) => c.name !== 'Cover');
  const hasCover = comps.some((c) => c.name === 'Cover');
  const readme = md(read('README.md'));
  const nav = `
<a href="#overview">Overview</a>
<span class="nav__head">Foundations</span>
<a href="#colour">Colour</a><a href="#type">Type</a><a href="#spacing">Spacing</a><a href="#radius">Radius</a><a href="#shadow">Shadow</a>
<span class="nav__head">Components</span>
${cards.map((c) => `<a href="#${c.name}">${esc(c.name)}</a>`).join('')}
<span class="nav__head">Assets</span>
${assetGroups.map((g) => `<a href="#assets-${g.toLowerCase()}">${esc(g)}</a>`).join('')}
<span class="nav__head">Use it</span>
<a href="#consume">Files &amp; URLs</a>`;

  return `<!doctype html>
<html lang="en-GB" data-theme="${themes[0]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)} Design System</title>
<meta name="description" content="${esc(config.description)}">
${ROBOTS}
${ICON}
${FONTS}
<link rel="stylesheet" href="/tokens.css">
<link rel="stylesheet" href="/site.css">
<script>try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t;}catch{}</script>
</head>
<body>
<header class="topbar">
  <a class="topbar__brand" href="/"><img class="on-light" src="/project/assets/Logos/lockup.svg" alt="${esc(name)}"><img class="on-dark" src="/project/assets/Logos/lockup-reverse.svg" alt="${esc(name)}"></a>
  <span class="topbar__title">Design System</span>
  <button class="topbar__theme" type="button" aria-label="Switch theme">Dark</button>
</header>
${hasCover ? `<section class="hero">
  <div class="cover"><iframe data-src="/components/Cover" title="${esc(name)} cover" scrolling="no"></iframe></div>
  ${tokens.meta?.ref ? `<p class="hero__meta">Synced from ${esc(tokens.meta?.repo ?? '')} ${esc(tokens.meta.ref)}</p>` : ''}
</section>` : ''}
<div class="layout">
  <nav class="sidenav" aria-label="Sections">${nav}</nav>
  <main class="content">
    <section id="overview" class="block">
      <h2 class="block__title">Overview</h2>
      <div class="prose">${readme}</div>
    </section>
    <section id="colour" class="block"><h2 class="block__title">Colour</h2><p class="lede">The brand palette is fixed; the roles change with the theme, and they're all the components read. The ratio is the ${esc(themes[0])} value against white.</p>${colourSection()}</section>
    <section id="type" class="block"><h2 class="block__title">Type</h2>${typeSection()}</section>
    <section id="spacing" class="block"><h2 class="block__title">Spacing</h2>${scaleSection('spacing', (t) => `<span class="bar" style="width:${t.value}"></span>`)}</section>
    <section id="radius" class="block"><h2 class="block__title">Radius</h2>${scaleSection('radius', (t) => `<span class="radius-demo" style="border-radius:${t.value}"></span>`)}</section>
    <section id="shadow" class="block"><h2 class="block__title">Shadow</h2>${scaleSection('shadow', (t) => `<span class="shadow-demo" style="box-shadow:var(--${t.name})"></span>`)}</section>
    <section id="components" class="block"><h2 class="block__title">Components</h2>${componentsSection(cards)}</section>
    ${assetsSection()}
    <section id="consume" class="block">
      <h2 class="block__title">Files &amp; URLs</h2>
      <table class="scale"><tbody>
        <tr><td><a href="/tokens.css"><code>/tokens.css</code></a></td><td>Every token as a CSS custom property (light on <code>:root</code>, dark on <code>[data-theme="dark"]</code>), plus a class per text style. The roles use shadcn's names, so Basecoat UI and shadcn/ui read them as they are.</td></tr>
        <tr><td><a href="/fonts.css"><code>/fonts.css</code></a></td><td>The <code>@font-face</code> rules for the self-hosted fonts.</td></tr>
        <tr><td><a href="/project/components/bundle.css"><code>/project/components/bundle.css</code></a></td><td>The component classes (<code>.${esc(prefix)}-*</code>). Load after tokens.css.</td></tr>
        <tr><td><a href="/project/tokens.json"><code>/project/tokens.json</code></a></td><td>Tokens as data, in the Claude Design System format.</td></tr>
        <tr><td><a href="/project/README.md"><code>/project/README.md</code></a></td><td>The brand book as Markdown, for agents.</td></tr>
        <tr><td><a href="/project/design-system.json"><code>/project/design-system.json</code></a></td><td>The system index: name, asset groups.</td></tr>
        <tr><td><code>${esc(config.package)}</code></td><td>The npm package, on GitHub Packages: tokens, theme, fonts, component CSS, logos and icons, and a <code>Logo</code> React component.</td></tr>
      </tbody></table>
    </section>
  </main>
</div>
<script>
  const root = document.documentElement;
  const button = document.querySelector('.topbar__theme');
  const frames = [...document.querySelectorAll('iframe[data-src]')];
  const apply = () => {
    const theme = root.dataset.theme;
    button.textContent = theme === 'dark' ? 'Light' : 'Dark';
    for (const f of frames) f.src = f.dataset.src + '?theme=' + theme;
  };
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    apply();
  });
  apply();
  const coverFrame = document.querySelector('.cover iframe');
  if (coverFrame) {
    const fitCover = () => { coverFrame.style.transform = 'scale(' + coverFrame.parentElement.clientWidth / 960 + ')'; };
    addEventListener('resize', fitCover);
    fitCover();
  }
</script>
</body>
</html>
`;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'components'), { recursive: true });
cpSync(SRC, join(OUT, 'project'), { recursive: true, filter: (p) => !p.endsWith('.DS_Store') });
cpSync(join(ROOT, 'site', 'site.css'), join(OUT, 'site.css'));
cpSync(join(ROOT, 'site', 'robots.txt'), join(OUT, 'robots.txt'));
cpSync(join(SRC, 'assets', 'Logos', 'favicon-32.svg'), join(OUT, 'favicon.svg'));
writeFileSync(join(OUT, 'tokens.css'), compileTokens());
writeFileSync(join(OUT, 'fonts.css'), `/* ${name} fonts, self-hosted. */\n\n${fontFaces(tokens, '/project/')}\n`);
const comps = readComponents();
for (const c of comps) writeFileSync(join(OUT, 'components', `${c.name}.html`), previewPage(c));
writeFileSync(join(OUT, 'index.html'), site(comps));
console.log(`Built ${comps.length} component pages, ${tokens.color.tokens.length} colours into dist/`);
