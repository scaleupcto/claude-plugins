// Runs before `npm publish`. The package is private to the GitHub org and published only
// to GitHub Packages, by .github/workflows/publish.yml for a version tag. A `--registry` flag
// overrides publishConfig and npm doesn't tell this script which registry it's using, so the
// only safe rule is: refuse to publish from anywhere but that workflow.
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const fail = (message) => {
  console.error(`Not publishing: ${message}`);
  process.exit(1);
};

if (pkg.publishConfig?.registry !== 'https://npm.pkg.github.com') {
  fail('publishConfig.registry must be https://npm.pkg.github.com.');
}
if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_WORKFLOW_REF?.includes('/publish.yml@') !== true) {
  fail('publish only from .github/workflows/publish.yml, by pushing a version tag.');
}
if (process.env.GITHUB_REF !== `refs/tags/v${pkg.version}`) {
  fail(`the tag must be v${pkg.version}, the version in package.json.`);
}
