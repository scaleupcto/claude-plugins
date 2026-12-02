#!/usr/bin/env node
// Renders the design-system templates into a repo.
//
//   node scaffold.mjs <target dir> <values.json>
//
// values.json holds: name, slug, prefix, org, repo, description, branchPrefix, author,
// remoteSite (true or false) and, with a remote site, vercelTeam and siteHost.
//
// Every {{key}} in a template is replaced with its value; placeholders it doesn't know, such as
// {{artifactUrl}} and {{blob:…}}, are left for later steps. Without a remote site it leaves out
// vercel.json and the <!-- remote-site --> blocks; with one, the <!-- local-site --> blocks.
// It never overwrites a file: it stops, listing what's already there.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const [target, valuesPath] = process.argv.slice(2);
if (!target || !valuesPath) {
  console.error('Usage: node scaffold.mjs <target dir> <values.json>');
  process.exit(1);
}
const TEMPLATES = new URL('../templates/repo/', import.meta.url).pathname;
const values = JSON.parse(readFileSync(valuesPath, 'utf8'));

const problems = [];
const need = (key, test, what) => { if (!test(values[key])) problems.push(`${key}: ${what}`); };
const str = (v) => typeof v === 'string' && v.trim() !== '';
need('name', str, 'the brand name, as it is written');
need('slug', (v) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v ?? ''), 'lowercase letters, digits and hyphens, used in file names');
need('prefix', (v) => /^[a-z][a-z0-9]{1,5}$/.test(v ?? ''), 'the class prefix: 2 to 6 lowercase letters or digits, e.g. "suc"');
need('org', (v) => /^[A-Za-z0-9-]+$/.test(v ?? ''), 'the GitHub org');
need('repo', (v) => /^[A-Za-z0-9._-]+$/.test(v ?? ''), 'the GitHub repo name');
need('description', str, 'a one-line description');
need('branchPrefix', str, 'the branch prefix, usually the GitHub username');
need('author', str, 'who the artifact records as the author of the first change');
need('remoteSite', (v) => typeof v === 'boolean', 'true or false');
if (values.remoteSite) {
  need('vercelTeam', str, 'the Vercel team slug');
  need('siteHost', (v) => /^[a-z0-9.-]+\.[a-z]+$/.test(v ?? ''), 'the site host name, e.g. design.example.com');
}
if (problems.length) {
  console.error(`values.json isn't complete:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

const all = {
  ...values,
  package: `@${values.org.toLowerCase()}/${values.repo.toLowerCase()}`,
  org: values.org.toLowerCase(),
  siteUrl: values.remoteSite ? `https://${values.siteHost}` : '',
  now: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
};
const RENAMES = { _gitignore: '.gitignore', _nvmrc: '.nvmrc', _github: '.github' };

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

const files = [];
for (const source of walk(TEMPLATES)) {
  const rel = relative(TEMPLATES, source).split('/').map((part) => RENAMES[part] ?? part).join('/');
  if (rel.endsWith('.DS_Store')) continue;
  if (!values.remoteSite && rel === 'vercel.json') continue;
  files.push({ source, rel, dest: join(target, rel) });
}

const clashes = files.filter((f) => existsSync(f.dest)).map((f) => f.rel);
if (clashes.length) {
  console.error(`Not scaffolding: these files are already there:\n  ${clashes.join('\n  ')}`);
  process.exit(1);
}

const keep = values.remoteSite ? 'remote-site' : 'local-site';
const drop = values.remoteSite ? 'local-site' : 'remote-site';
const render = (text) => text
  .replace(new RegExp(`<!-- ${drop} -->\\n[\\s\\S]*?<!-- /${drop} -->\\n`, 'g'), '')
  .replace(new RegExp(`<!-- /?${keep} -->\\n`, 'g'), '')
  .replace(/\{\{([A-Za-z]+)\}\}/g, (m, key) => (typeof all[key] === 'string' ? all[key] : m));

for (const f of files) {
  mkdirSync(dirname(f.dest), { recursive: true });
  writeFileSync(f.dest, render(readFileSync(f.source, 'utf8')));
}
console.log(`Scaffolded ${files.length} files into ${target} (package ${all.package}, prefix ${values.prefix}-, ${values.remoteSite ? `remote site at ${all.siteUrl}` : 'local site only'})`);
