# {{repo}}

The design system for all {{name}} branded projects. This is its only purpose, so keep
project-specific code out of it.

- GitHub: `{{org}}/{{repo}}`
<!-- remote-site -->
- Vercel: `{{repo}}` in the `{{vercelTeam}}` team, served at {{siteHost}}
<!-- /remote-site -->
- Claude Design System artifact: {{artifactUrl}}

## The design system

`project/` holds the system in the Claude Design System file format (see README.md for
the layout). It's the source of truth, and the same files are published to the artifact.
It was built from `source/` and the sources listed in `tokens.json` `meta`. Copy values from
the sources, never approximate them; record where they came from in `tokens.json` `meta`.

- Every colour the components, the site and the package read is a role from
  `scripts/roles.mjs` (`primary`, `heading`, `highlight` …), with a light and a dark value.
  The brand's own palette names (`--{{slug}}-…`, or names like `ink` and `sun`) are for the
  brand book and for role values only. `bundle.css` never reads them or a raw hex value;
  `npm run build` fails if it does. A component that needs a new colour needs a new role:
  add it to `roles.mjs` and to `tokens.json`.
- Logos live in `project/assets/Logos` under fixed names (`lockup.svg`, `lockup-reverse.svg`,
  `mark.svg`, `mark-reverse.svg`, `favicon-16.svg`, `favicon-32.svg`, `app-icon-180.svg`,
  `app-icon-512.svg`); a name ending `-reverse` is drawn for the dark ground. Copy logo files
  from the brand's sources; never redraw or retype a mark.
- `.pen` files are encrypted. Read and edit them only through the Pencil MCP tools, never
  with Read or Grep.
- `npm run build` compiles the site into `dist/` (gitignored). Run it before committing to
  check nothing breaks; `npm run serve` serves it locally.
- Images under `project/assets/` are uploads in the artifact, recorded with their ids in
  `design-system.json`. A new image has to be uploaded to the artifact first to get its id
  (`upload_asset`), then recorded with `node scripts/assets.mjs record <Group>/<file>=<id>`.
  Previews reference uploads as `/_blob/<id>`; write `{{blob:<Group>/<file>}}` before the
  upload and run `node scripts/assets.mjs blobs` after it. The build rewrites both to paths.
- The artifact's upload strips `<style>` blocks from SVGs, so set colours as `fill` or
  `stroke` attributes, never as classes. After changing an icon, run
  `node scripts/assets.mjs icons` to bake the heading colour in.
- Don't write `tokens.css`, `manifest.json` or `api/` into `project/`: the artifact
  generates them.
- After changing `project/`, publish the changed files to the artifact as well, so the repo
  and the artifact match. Publish `design-system.json` last, and only when its keys change.
  Read the artifact's copy right before, and keep any keys the page changed.

## The npm package

`{{package}}` is built by `scripts/build-package.mjs` into `package/` (see README.md). It keeps
the fifth day design system's theme contract (`source/fifthday-contract.json`, a copy of its
list of names), so fifth day's components render in {{name}}'s brand. Nothing in this repo
depends on fifth day's package.

- Every value comes from `project/tokens.json`. The script's role table only says which role
  fills each fifth day name; `design-system.config.json` `fifthday` says which type style
  fills each fifth day type name.
- `npm run build:package` fails if the package stops keeping the contract. Run it, and
  `npm run typecheck`, before committing. When fifth day's contract changes, copy its
  `contract.json` to `source/fifthday-contract.json` and fill in any new names.
- `source/rasters/` and `src/logo-art.ts` are generated from the logo SVGs, by
  `scripts/build-icons.py` and `scripts/build-package.mjs`. Don't edit them by hand.
- A change apps can see needs a version bump. Releases go out by tag from `main`:
  `npm version patch|minor|major`, then `git push --follow-tags`, and
  `.github/workflows/publish.yml` publishes to GitHub Packages. Never run `npm publish` by
  hand, and never publish to the public npm registry.

## Keeping it private

The design system is internal. Never make the artifact public.
<!-- remote-site -->
The site must sit behind Vercel Authentication and never be indexed. Keep every layer in
place:

- Vercel Authentication covers all deployments, production included
  (`ssoProtection.deploymentType: "all"` on the project).
- `site/robots.txt` disallows everything.
- `vercel.json` sends `X-Robots-Tag: noindex, nofollow, …` and `Referrer-Policy:
  no-referrer` on every response.
- Every page the build writes carries a `<meta name="robots" content="noindex, …">`.
<!-- /remote-site -->

## How we work

- **Worktrees**: all work is done in git worktrees under `.claude/worktrees/<short-name>`,
  never directly in the main checkout, which stays on `main`.
- **Branches**: prefixed with `{{branchPrefix}}/`, e.g. `{{branchPrefix}}/some-feature`.
- **Commits**: semantic (Conventional Commits) messages, `type(scope): summary`, with type
  one of `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `build`, `perf` or `style`.
- **Pull requests**: each piece of work goes up as a PR to `main`.
- **Merging**: when the user asks you to merge a PR, run these from the main checkout:
  1. `gh pr merge <number> --squash`. Don't pass `--delete-branch`: it fails while a
     worktree still has the branch checked out.
  2. `git worktree remove .claude/worktrees/<short-name>`
  3. `git branch -D {{branchPrefix}}/<short-name>`
  4. `git push origin --delete {{branchPrefix}}/<short-name>`
  5. Leave the user on a freshly pulled `main` in the main checkout:
     `git checkout main && git pull --prune`
