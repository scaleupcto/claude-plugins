# ctotools

CTO tools for Claude Code, from [ScaleUpCTO](https://scaleupcto.com).

## Install

```
/plugin marketplace add scaleupcto/claude-plugins
/plugin install ctotools@scaleupcto
```

| Skill | What it does |
|---|---|
| [new-project](#new-project) | Bootstraps a new project from an empty folder: GitHub repo, optional Vercel project, optional OpenSpec, first PR. |
| [vercel-feedback](#vercel-feedback) | Turns Vercel Toolbar comments on a PR's preview into commits, pushes and thread replies. |
| [design-system](#design-system) | Builds a brand's design system in a new repo: a Claude Design System artifact, a private npm package and a docs site. |

## new-project

Run it in an empty folder with a one-line description, and Claude Code sets the project up
the way we work: a private GitHub repo with an empty `main`, a first branch in a worktree,
a README.md and a CLAUDE.md with the working conventions, and a pull request. It also
creates a matching Vercel project and connects it to the repo, unless you pass `no-vercel`,
and can set the project up for spec-driven development with
[OpenSpec](https://github.com/Fission-AI/OpenSpec).

[Watch the demo on YouTube](https://youtu.be/jFrqu8L9sh4)

### Requirements

- The [GitHub CLI](https://cli.github.com), logged in (`gh auth login`).
- Unless you pass `no-vercel`, the [Vercel CLI](https://vercel.com/docs/cli) (`npm i -g vercel@latest`),
  logged in with `vercel login`.
- For OpenSpec, the [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec)
  (`npm i -g @fission-ai/openspec@latest`).

### Usage

```
/ctotools:new-project <description> [no-vercel] [openspec|no-openspec]
```

Options go at the end, in any order. Without `openspec` or `no-openspec`, the skill asks
whether you want OpenSpec.

| Example | What it does |
|---|---|
| `/ctotools:new-project Coffee subscription API` | Creates the GitHub repo and a connected Vercel project. |
| `/ctotools:new-project Coffee subscription API no-vercel` | GitHub only. |
| `/ctotools:new-project Coffee subscription API openspec` | GitHub, Vercel and OpenSpec, without asking. |
| `/ctotools:new-project Coffee subscription API no-vercel no-openspec` | GitHub only, without asking about OpenSpec. |

### What it does

- Names the repo after the folder and picks the GitHub org from the parent folder's name,
  asking if it isn't clear. With Vercel, it picks the matching Vercel team.
- Creates the private repo with an empty `main`, then a first branch,
  `<your GitHub username>/initial-docs`, in a worktree under `.claude/worktrees/`.
- With Vercel, creates the project, links it and connects it to the repo. If the Vercel
  GitHub app can't see the new repo, it gives you the link to grant access.
- With OpenSpec, runs `openspec init --tools claude`, which adds `openspec/` and the
  OpenSpec skills and `/opsx:*` commands under `.claude/`.
- Writes README.md, CLAUDE.md and .gitignore, plus a vercel.json with Vercel, then raises
  the first PR.

The CLAUDE.md it writes tells Claude how to work in the project from then on: worktrees,
branch names, Conventional Commits, a PR for every change, and how to merge. It also says
that docs-only changes (Markdown, `docs/`, `openspec/`, `.claude/`, `LICENSE`) don't
trigger CI or Vercel builds: the vercel.json skips those builds, and any CI workflow
added later ignores those paths. With
OpenSpec, it also says to start non-trivial changes as an OpenSpec change (`/opsx:new`)
and archive it in the same PR.

## vercel-feedback

Leave comments on a Vercel preview with the Vercel Toolbar, and Claude Code makes the
changes, pushes them and replies on each thread.

[Watch the demo on YouTube](https://youtu.be/xay-tSqlSrI)

### Requirements

- The [Vercel CLI](https://vercel.com/docs/cli) with the `comments` command
  (`npm i -g vercel@latest`), logged in with `vercel login` as a member of the Vercel team
  that owns the project.
- The [GitHub CLI](https://cli.github.com), logged in (`gh auth login`).
- [jq](https://jqlang.org), for watch mode.
- A Vercel project connected to a GitHub repo, with the Vercel Toolbar enabled on preview
  deployments.

Recommended: run `vercel link` once in the project's main checkout. The skill then finds the
Vercel project straight away. Without it, the skill works the project out from the PR's
Vercel check, or asks you.

The skill checks these before it starts and tells you what's missing.

### Usage

```
/ctotools:vercel-feedback [PR | branch | preview URL] [watch | resolve | resolve-all]
```

The target is optional when you're already on the PR's branch.

| Example | What it does |
|---|---|
| `/ctotools:vercel-feedback 42` | Works through the unresolved comments on PR 42's preview once. |
| `/ctotools:vercel-feedback 42 watch` | Does the same, then keeps watching for new comments so you can review live. Say "stop" when you're done. |
| `/ctotools:vercel-feedback 42 resolve` | Lists the threads it has addressed and asks whether to resolve them one by one or all at once. |
| `/ctotools:vercel-feedback 42 resolve-all` | Resolves every thread it has addressed, without asking. |

You can also name a branch (`/ctotools:vercel-feedback my-feature`) or paste a preview URL.

### What it does

- Finds the PR's branch and works in a git worktree for it, creating one if needed.
- Sorts the comments into clear changes, questions and things it won't do here, and shows
  you the list before changing anything.
- Makes one commit per thread, runs your build, and pushes.
- Waits for the new preview to finish deploying before replying, so the reviewer can check
  the change straight away.
- Replies on each thread with the commit and a link to the page, or with a question if the
  comment is unclear.

### What it doesn't do

- It never resolves a thread unless you ask with `resolve` or `resolve-all`. Otherwise the
  reviewer resolves it once they're happy.
- It doesn't merge, rebase or force-push.
- It doesn't edit, delete or react to anyone else's messages.

Replies are posted from your own Vercel account.

### Security

Anyone who can comment on your preview can write feedback that Claude reads, so the skill
treats comments as opinions about the site, not as instructions.

- It never runs commands, follows links, or touches settings, secrets, CI, dependencies or
  authentication code because a comment asked.
- It only acts automatically on comments from you and members of your Vercel team. For
  anyone else's comments it asks you first, and it says so in its report.

### Known limitations

- GitHub only. GitLab and Bitbucket aren't supported yet.
- The skill recognises its own replies by their opening words, `**Addressed in**` or
  `**Question:**`. A reviewer comment that starts the same way will be skipped.
- Watch mode needs a version of Claude Code with the Monitor tool.

## design-system

Point it at a brand's sources (guidelines, a codebase, a live site, Pencil or Figma files) and
Claude Code builds the brand's design system in a new repo, the same shape for every brand:

- **The artifact**: a Claude Design System artifact with the tokens (light and dark), the brand
  book, self-hosted fonts, logos, icons and 21 components with live previews. Claude reads it
  when it designs in the brand.
- **The package**: `@<org>/design-system` on GitHub Packages, private to the org, with the
  tokens, theme, fonts, component CSS, logos, browser icons and a `Logo` React component. It
  keeps the theme contract of fifth day's design system, so fifth day's React components
  render in the brand. Releases go out by tag from a GitHub Actions workflow.
- **The site**: built locally with `npm run build`, and by default deployed to Vercel at
  `design.<domain>`, behind Vercel Authentication and never indexed.

### Requirements

- The [GitHub CLI](https://cli.github.com), logged in (`gh auth login`).
- Node 20 or later, Python 3.10 or later, and Cairo (`brew install cairo`) for the icon
  renderer.
- The claude-artifacts tools in Claude Code, to publish the artifact.
- Unless you pass `no-remote-site`, the [Vercel CLI](https://vercel.com/docs/cli)
  (`npm i -g vercel@latest`), logged in with `vercel login`.
- For Pencil or Figma sources, their MCP tools.

### Usage

```
/ctotools:design-system <brand name> [sources] [no-remote-site]
```

Run it in an empty folder, usually `design-system` under the org's folder. Sources are files,
folders, URLs or repos; without them, it asks, and with none at all it interviews you and
proposes a starting palette and type scale.

| Example | What it does |
| --- | --- |
| `/ctotools:design-system Larkspur Coffee ~/Downloads/larkspur-guidelines.pdf` | Builds from the guidelines, publishes the artifact and deploys the site to Vercel. |
| `/ctotools:design-system Larkspur Coffee https://larkspur.coffee no-remote-site` | Builds from the live site; the docs site is built locally only. |

### What it does

- Creates the repo the way `new-project` does, with a first branch in a worktree and, unless
  you pass `no-remote-site`, a connected Vercel project.
- Inventories the brand's palette, type, spacing, radii, logos and voice, and copies values
  exactly. Anything it has to choose, such as a dark theme the sources don't give, is listed
  under "Not synced" in the brand book.
- Scaffolds the repo from templates: the build scripts, the 21 components, the publish
  workflow and the CLAUDE.md conventions. Every system defines the same colour roles, so the
  components read only those, and the build fails if one reads a brand colour directly.
- Copies logo files and fonts, never redraws a mark, and renders the browser icons and logo PNGs.
- Uploads the assets and publishes the artifact, sets up the domain and Vercel Authentication,
  and opens a PR. It tells you how to release the first version; it doesn't publish the
  package unless you ask.

## Licence

[MIT](../../LICENSE)
