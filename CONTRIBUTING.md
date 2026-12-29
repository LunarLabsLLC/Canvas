# Contributing

## Setup

1. Install [lefthook](https://lefthook.dev) and [gitleaks](https://github.com/gitleaks/gitleaks), plus the project toolchain.
2. Run `lefthook install` once after cloning.

Hooks run gitleaks and format/lint checks on staged files before each commit, validate the commit message, and run lint, typecheck, tests and the build before each push. Never bypass them with `--no-verify`; fix the cause instead.

CI also runs two suites that need `bun run build` first:

- `bun run test:packages` installs every packed package into clean npm and Bun projects.
- `bun run test:browser` in `apps/website` tests the built site and the component gallery in Chromium, with an axe scan of every page.

## Branches

Branch from `main` using `<type>/<short-description>`: `feat/`, `fix/`, `security/`, `refactor/`, `docs/`, `chore/`, `release/`.

## Commits

Commits follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>(<optional scope>): <lowercase summary, max 72 chars in the header>

<optional body, wrapped at 100>

<optional footers, e.g. BREAKING CHANGE: ..., Refs: #123>
```

Types: `feat`, `fix`, `perf`, `refactor`, `security`, `docs`, `style`, `test`, `build`, `ci`, `chore`, `revert`. Mark breaking changes with `!` after the type or scope and a `BREAKING CHANGE:` footer.

## Pull requests

- The PR title is a Conventional Commit header; it becomes the squash commit.
- Fill in every section of the template. Say what you ran to test it.
- CI must be green. Security findings are fixed or documented as scoped, expiring exceptions in `.trivyignore.yaml` or `.gitleaks.toml`, never silenced by disabling a scanner.

## Releases

Releases are automated from `main` (and `alpha`, `beta`, `rc` prereleases) by semantic-release. Do not create tags by hand. Each GitHub release carries its notes; there is no changelog file. The Releases page of the docs, `/docs/contributing/releases/`, covers the npm packages, the CDN files and the steps that turn publishing on.
