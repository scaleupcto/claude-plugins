# {{repo}}

The design system for all {{name}} branded projects: colour and type tokens, spacing, radii
and shadows, fonts, logos and icons, the brand book, and static CSS components.

<!-- remote-site -->
- Live site: {{siteUrl}} (Vercel Authentication required)
<!-- /remote-site -->
- Claude Design System artifact: {{artifactUrl}}

## Layout

- `project/` is the design system, in the Claude Design System file format. It's the
  source of truth, and the same files are published to the artifact.
  - `design-system.json`: the index (name, asset groups and their upload ids).
  - `tokens.json`: every token, light and dark. The colour roles every brand defines are
    listed in `scripts/roles.mjs`; the components read only those.
  - `README.md`: the brand book.
  - `components/<Name>/preview.html` and `README.md`: one live preview and guidelines per
    component; `components/bundle.css` holds the `{{prefix}}-` classes and
    `components/index.d.ts` the props an implementation should take.
  - `fonts/`: the self-hosted font files, with their licences.
  - `assets/Logos/`, `assets/Icons/`: logo and icon SVGs.
- `source/` holds the design inputs, which aren't published to the artifact, the theme
  contract the package keeps (`fifthday-contract.json`), and `rasters/`: the package's PNG
  and ICO icons, logo PNGs and web manifest, rendered from the logo SVGs.
- `src/`: the `Logo` React component. `logo-art.ts` is generated from the logo SVGs.
- `scripts/build.mjs` builds the site into `dist/`: `tokens.css` and `fonts.css`, a page per
  component preview, and the index page.
- `scripts/build-package.mjs` builds the npm package into `package/` (gitignored).
- `scripts/assets.mjs` bakes the icon colour and records artifact uploads.
- `site/` holds the site chrome (`site.css`) and `robots.txt`.
- `design-system.config.json`: the name, class prefix and package name, and which type
  styles fill fifth day's type names.

## Building

```bash
npm install
npm run build           # the site, into dist/
npm run serve           # serves dist/ at http://localhost:3000
npm run build:package   # the npm package, into package/
npm run typecheck
```

## Using it

`{{package}}` is private to the `{{org}}` org, published to GitHub Packages and never to the
public npm registry. Pin an exact version, and point the scope at GitHub in the app's
`.npmrc`:

```ini
@{{org}}:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

```sh
npm install --save-exact {{package}}@<version>   # or: bun add --exact
```

`NPM_TOKEN` is a personal access token (classic) with `read:packages`. Locally,
`gh auth refresh -s read:packages` and then `export NPM_TOKEN=$(gh auth token)`.

| Export | What it is |
| --- | --- |
| `styles.css` | Everything for a {{name}} project: fonts, tokens, theme and the `{{prefix}}-` components. |
| `css/fonts.css` | `@font-face` rules for the self-hosted fonts. |
| `css/tokens.css` | Every token: the palette and roles (light, and dark under `[data-theme="dark"]` or `.dark`), spacing, radii, shadows, and fifth day's type, line, motion and layout names. |
| `css/theme.css` | fifth day's semantic roles (`--bg`, `--heading`, `--action-bg` …) in {{name}}'s colours, for the page, `.fd-light` and the dark band `.fd-reverse`. |
| `css/components.css` | The `{{prefix}}-` component CSS (`project/components/bundle.css`). |
| `tokens`, `tokens.json` | The tokens as a JS object, and `project/tokens.json`. |
| `assets/icons/*` | Browser icons: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `app-icon-192/512.png`, `maskable-icon-192/512.png`, `site.webmanifest`. |
| `assets/logo/*` | The logos as `{{slug}}-*.svg`, and transparent PNGs in `png/` (lockups 480, 960 and 1920px wide, for email; marks 128 to 512px tall). |
| `assets/ui-icons/*` | The Lucide icons the components use, with the heading colour baked in. |
| `.` | `Logo`, a React component (`size`, `markOnly`, `href`). It switches to the reverse artwork in the dark theme and inside `.fd-reverse`. |

### With Basecoat UI or shadcn/ui

The colour roles use shadcn's names, so `css/tokens.css` themes Basecoat UI and shadcn/ui as
it is. Load it after their CSS; `.dark` and `[data-theme="dark"]` both switch to dark.

### With fifth day's components

The fifth day components read only the names in its theme contract. `css/tokens.css` and
`css/theme.css` define every one of them with {{name}}'s values, so load these in place of
fifth day's fonts, tokens and theme:

```ts
import '{{package}}/css/fonts.css';
import '{{package}}/css/tokens.css';
import '{{package}}/css/theme.css';
import '@fifthday-ai/design-system/css/base.css';
import '@fifthday-ai/design-system/css/components.css';
import { Logo } from '{{package}}';
```

`scripts/build-package.mjs` fails the build if the package stops keeping the contract in
`source/fifthday-contract.json`. When fifth day's contract changes, copy its `contract.json`
there and fill in the new names.

### Releasing

Bump the version and push the tag; `.github/workflows/publish.yml` publishes it:

```sh
npm version minor   # or patch / major; commits package.json and tags v<version>
git push --follow-tags
```

Only that workflow can publish: `scripts/check-publish.mjs` refuses anything else.

### Icons

After changing a logo SVG, render the PNGs and icons again (needs Cairo, `brew install cairo`):

```sh
python3 -m venv .venv && .venv/bin/pip install cairosvg pillow
.venv/bin/python scripts/build-icons.py
```

## Hosting

<!-- remote-site -->
Deployed on Vercel as the `{{repo}}` project in the `{{vercelTeam}}` team, at {{siteHost}},
behind Vercel Authentication. Pushes to `main` deploy to production.
<!-- /remote-site -->
<!-- local-site -->
Not deployed. Build the site with `npm run build` and open it with `npm run serve`.
<!-- /local-site -->

## Working on this repo

See [CLAUDE.md](CLAUDE.md) for how we work: worktrees, branches, commits, PRs and merging,
and how to keep the artifact in sync.
