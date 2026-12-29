# Agent instructions

Read this before changing anything in this repository.

## Conventions

- Commits: Conventional Commits 1.0.0, enforced by commitlint (`.commitlintrc.json`). Types: feat, fix, perf, refactor, security, docs, style, test, build, ci, chore, revert. Lowercase type, header at most 72 characters, `!` or a `BREAKING CHANGE:` footer for breaking changes.
- Branches: `feat/`, `fix/`, `security/`, `refactor/`, `docs/`, `chore/`, `release/`.
- Hooks: lefthook (`lefthook.yml`). Never use `--no-verify`.
- Releases: semantic-release decides the version and creates the tag; git-cliff writes `CHANGELOG.md` and release notes. Never tag, bump versions or edit the changelog by hand.

## Checks

Run the commands in `lefthook.yml` (`pre-commit`, `pre-push`) before claiming work is done. Report only checks that actually ran, with their result.

## Security

- Never commit secrets, keys, `.env` files or credentials. gitleaks runs on every commit and in CI.
- Never disable, skip or weaken gitleaks, Trivy, commitlint or CI jobs to make a pipeline pass. Exceptions go in `.trivyignore.yaml` or `.gitleaks.toml` with a statement, a narrow path and an expiry.
- Pin third-party CI actions to full commit SHAs.

## Boundaries

Do not push, publish, deploy or release without explicit authorization from a maintainer.

## Product

Canvas is a free, open-source component, icon and motion library for anyone to use in their own projects, in the spirit of daisyUI, React Bits, shadcn/ui and Iconsax. It is made and maintained by LunarLabs but is not tied to LunarLabs products. Products: Canvas UI, Icons, Motion, Themes, Blocks and Studio. Licensed under the LunarLabs Open Source License (`LICENSE`). Tagline: "Everything you need to build something beautiful."

## Layout

| Path                | Contents                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `packages/tokens`   | Design tokens, the single source for colour, type, space, radius, shadow, motion. Exports CSS variables, JSON, TS, Tailwind. |
| `packages/css`      | Framework-free CSS components built on tokens.                                                                               |
| `packages/icons`    | Original SVG icons. Source SVGs plus generated React, sprite and raw outputs. No React needed for raw SVG.                   |
| `packages/ui`       | React components.                                                                                                            |
| `packages/motion`   | Animations, animated components, effects.                                                                                    |
| `packages/themes`   | Predefined themes and theme tooling.                                                                                         |
| `packages/blocks`   | Full interface sections.                                                                                                     |
| `packages/registry` | Machine-readable component registry.                                                                                         |
| `packages/cli`      | `canvas` installation CLI.                                                                                                   |
| `packages/mcp`      | Read-only MCP server for the registry, icons, themes and docs data. Bundles the website's reference data at build time.      |
| `apps/website`      | Public site and docs (Astro).                                                                                                |
| `apps/playground`   | Canvas Studio.                                                                                                               |
| `skills/canvas`     | Agent skill for building with Canvas. `packages/mcp/tests/skill.test.ts` checks every name in it.                            |
| `brand/`            | Logo, mark, wordmark, palette, brand guidelines.                                                                             |

Runtime: Bun workspaces (needs the npm ecosystem, Vite, Biome, `tsc`). TypeScript is the native 7.x compiler.

## Rules specific to Canvas

- Builds, tests, dev servers and browsers run in an `instabox` or `boat` sandbox, never on the maintainer's workstation.
- Icons are drawn from scratch on the Canvas grid. Never copy, trace or relabel Iconsax, Lucide, Phosphor or any other set. Iconsax Premium may be looked at for internal reference only.
- Keyboard, focus, dismissal, positioning and form behaviour lives in `packages/ui/src/internal`, one folder per concern. Reuse it, prefer native platform features, and do not add a headless UI dependency.
- Never offer a variant, framework or option in the docs that is not implemented and tested.
- Never fabricate benchmark numbers, testimonials or statistics.
- No code comments. Names carry the meaning.
- `docs/` is local scratch (specs, plans) and is gitignored. Public documentation lives in `apps/website`.
- No AI attribution in commits, PRs or code: nothing says an agent wrote or co-wrote a change. This file and `CLAUDE.md` are the only agent instructions for working in this repo. Product features for users of AI tools (`packages/mcp`, `skills/canvas`, the AI tools docs page, `llms.txt`) are documentation, not attribution.

## Model responsibilities

| Area                                                                                | Model                                                                                                    |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Visual direction, branding, components, icons, motion, accessibility reviews        | GPT-6.3 Astra (xhigh) leads, Claude Opus 5.6 (xhigh) and Claude Fable 5.2 (xhigh) collaborate and review |
| Core engineering, package architecture, tooling, compatibility, tests, distribution | Claude Opus 5.6                                                                                          |
| Technical documentation and component references                                    | Claude Sonnet 5.6                                                                                        |
| Changelogs, README upkeep, routine docs                                             | Claude Haiku 5.5                                                                                         |

## Project management

Roadmap in Plane (Scala Suite workspace, project Canvas). Actionable work in GitHub Issues on `LunarLabsLLC/Canvas`. Cross-reference both; link commits and PRs to issues.
