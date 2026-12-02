// Small jobs on project/assets/ that the artifact's uploads need.
//
//   node scripts/assets.mjs icons
//       Bakes the light `heading` colour into the Lucide icons in project/assets/Icons, in place
//       of currentColor, so they show when loaded through <img>. Run it before uploading them.
//
//   node scripts/assets.mjs record <Group>/<file>=<blob id> …
//       Records uploads in project/design-system.json: assetGroups.<Group>.files.<file> with
//       its size and type, and the file at the end of the group's order. The id is the one in
//       the /_blob/<id> url the upload returned.
//
//   node scripts/assets.mjs blobs
//       Replaces each {{blob:<Group>/<file>}} in the component previews with /_blob/<id> from
//       project/design-system.json. Run it once the files it names are recorded.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { ROOT, valueIn } from './roles.mjs';

const PROJECT = join(ROOT, 'project');
const indexPath = join(PROJECT, 'design-system.json');
const TYPES = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const [command, ...args] = process.argv.slice(2);

if (command === 'icons') {
  const tokens = JSON.parse(readFileSync(join(PROJECT, 'tokens.json'), 'utf8'));
  const ink = valueIn(tokens, 'heading', 'light');
  const dir = join(PROJECT, 'assets/Icons');
  const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));
  for (const f of files) {
    const path = join(dir, f);
    writeFileSync(path, readFileSync(path, 'utf8').replace(/stroke="(currentColor|#[0-9a-fA-F]{3,8})"/, `stroke="${ink}"`));
  }
  console.log(`Baked ${ink} into ${files.length} icons`);
} else if (command === 'record') {
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  index.assetGroups ??= {};
  index.groups ??= [];
  for (const arg of args) {
    const m = /^([^/=]+)\/([^=]+)=([0-9a-f]{32})$/.exec(arg.replace(/^\/_blob\//, ''));
    if (!m) throw new Error(`Expected <Group>/<file>=<blob id>, got ${arg}`);
    const [, group, name, blob] = m;
    const key = name.replace(/[^A-Za-z0-9_./-]/g, (c) => [...Buffer.from(c)].map((b) => `~${b.toString(16).padStart(2, '0')}`).join(''));
    const g = (index.assetGroups[group] ??= { name: group, tile: group === 'Icons' ? 'xs' : 'l', order: [], files: {} });
    if (!index.groups.includes(group)) index.groups.push(group);
    g.files[key] = { blob, name, size: statSync(join(PROJECT, 'assets', group, name)).size, type: TYPES[extname(name).toLowerCase()] ?? 'application/octet-stream' };
    if (!g.order.includes(name)) g.order.push(name);
  }
  writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  console.log(`Recorded ${args.length} uploads in project/design-system.json`);
} else if (command === 'blobs') {
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  const ids = {};
  for (const g of Object.values(index.assetGroups ?? {})) for (const f of Object.values(g.files ?? {})) ids[`${g.name}/${f.name}`] = f.blob;
  const missing = new Set();
  let count = 0;
  const dir = join(PROJECT, 'components');
  for (const comp of readdirSync(dir)) {
    const path = join(dir, comp, 'preview.html');
    let html;
    try { html = readFileSync(path, 'utf8'); } catch { continue; }
    const next = html.replace(/\{\{blob:([^}]+)\}\}/g, (m, p) => {
      if (!ids[p]) { missing.add(p); return m; }
      count += 1;
      return `/_blob/${ids[p]}`;
    });
    if (next !== html) writeFileSync(path, next);
  }
  if (missing.size) throw new Error(`Not uploaded yet, so not replaced: ${[...missing].join(', ')}`);
  console.log(`Replaced ${count} {{blob:…}} references`);
} else {
  console.error('Usage: node scripts/assets.mjs icons | record <Group>/<file>=<blob id> … | blobs');
  process.exit(1);
}
