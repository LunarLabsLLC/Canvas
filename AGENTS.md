# Canvas

Canvas is a free, open-source component, icon and motion library for anyone to use in their own projects, in the spirit of daisyUI, React Bits, shadcn/ui and Iconsax. LunarLabs makes and maintains it, but it is not tied to LunarLabs products. Licensed under the LunarLabs Open Source License (`LICENSE`).

Tagline: "Everything you need to build something beautiful."

Products: Canvas UI, Icons, Motion, Themes, Blocks and Studio, plus the website and docs, the `canvas` CLI, the registry, CDN files and the AI integrations (MCP server, agent skill, `llms.txt`).

## What we never compromise on

### 1. Original

Canvas has its own visual identity. Other libraries are quality references, never sources. Icons are drawn from scratch on the Canvas grid. Never copy, trace or relabel Iconsax, Lucide, Phosphor or any other set. Iconsax Premium may be looked at for internal reference only, never redistributed.

### 2. Honest

Never offer a variant, framework or option in the docs that is not implemented and tested. Never fabricate benchmark numbers, testimonials or statistics. Each component's page says only what that component does.

### 3. Light

People install Canvas into their own apps, so every kilobyte we ship is a kilobyte they ship. Size budgets for packages, the website and Studio fail the build when exceeded. Prefer native platform features, and do not add a headless UI dependency. Keyboard, focus, dismissal, positioning and form behaviour live in `packages/ui/src/internal`, one folder per concern. Reuse them.

### 4. Accessible everywhere

Every component must work with a keyboard and a screen reader, in all six themes, light and dark, forced colours, 200% text spacing and reduced motion. It also works in Chromium, Firefox and WebKit, and it hydrates cleanly from server HTML.

## A note from the maintainers

Simple systems, no slop. Search for what already exists before writing anything: another component, hook, token or helper is the most common source of bloat here. Extend what exists with an optional prop rather than forking it. Ship only what was asked. The shortest correct diff is the default.

Think of what follows as good defaults. The maintainer's instructions in the conversation override anything here. If a rule fights the task in front of you, say so and get a maintainer's sign-off before breaking it.

## Terminology

- **you**: the agent reading this file.
- **maintainers**: LunarLabs, the people building Canvas.
- **users**: developers who install Canvas into their own projects.
- **item**: anything the registry lists: a component, block, icon, motion effect or theme.

## Ways to hurt yourself

1. **Building on the workstation.** Builds, tests, dev servers and browsers run in an `instabox` or `boat` sandbox, never on the maintainer's machine. Delete the sandbox when you finish. Light commands such as git, reading files and Biome on staged files are fine.
2. **Running tools before install.** In a fresh worktree, `bunx biome` without `node_modules` downloads and runs an unrelated npm package called `biome`. Run `bun install --frozen-lockfile --ignore-scripts` first, and call tools through `./node_modules/.bin/`.
3. **Baking in origins.** Every public address comes from `origins.json`. A test fails on any other public host in source. Never hard-code a domain.
4. **Leaking credentials.** Never print, copy or commit `.env` files, tokens or keys. gitleaks runs on every commit and in CI. Publishing credentials never reach a public client.

## Hit every surface

The most common defect here is a change that works where you tested it and is missing everywhere else. Before calling a change done, walk this list:

- **Packages.** A React component (`packages/ui`) with a CSS counterpart (`packages/css`) changes both. Tokens change only in `packages/tokens`, the single source for colour, type, space, radius, shadow and motion.
- **Registry and CLI.** New and renamed items reach `packages/registry`, so `canvas add` installs them.
- **Docs.** The website build fails when a component lacks docs data, a public prop is undescribed, or a described prop does not exist. Add the entry in `apps/website/src/lib/react/content/`, a live demo in `apps/website/src/components/react/Demo.tsx`, and CSS classes in `apps/website/src/lib/catalog.ts`.
- **AI surfaces.** `packages/mcp` bundles the website's reference data, and `packages/mcp/tests/skill.test.ts` checks every name in `skills/canvas`. Rename an item and both follow.
- **Themes and modes.** Check all six themes, light and dark, and forced colours.
- **Browsers.** CI runs Chromium, Firefox and WebKit. WebKit on CI uses older ICU locale data, so text formatted on the server must survive hydration unchanged.

## Verifying

- Run the `lefthook.yml` commands before claiming work is done: `bun run lint`, `bun run typecheck`, `bun run test` and `bun run build`. Report only checks that actually ran, with their result.
- After a build, CI also runs `bun run test:packages`, which installs every packed package into clean projects, and `bun run test:browser` in `apps/website`, which runs Playwright with an axe scan of every page.
- Browser tests wait for React with `apps/website/tests/hydration.ts`, never with sleeps or longer timeouts.
- For any visual change, look at the rendered result: desktop and phone widths, light and dark. Fix what looks wrong before handing back.

## Commits and pull requests

- Conventional Commits 1.0.0, enforced by commitlint (`.commitlintrc.json`). Types: feat, fix, perf, refactor, security, docs, style, test, build, ci, chore, revert. Lowercase, header at most 72 characters. Mark breaking changes with `!` or a `BREAKING CHANGE:` footer.
- Branches: `feat/`, `fix/`, `security/`, `refactor/`, `docs/`, `chore/`, `release/`.
- Hooks: lefthook. Never use `--no-verify`.
- Releases: semantic-release decides the version and creates the tag; git-cliff writes the release notes on each GitHub release. There is no changelog file. Never tag or bump versions by hand.
- Never disable, skip or weaken gitleaks, Trivy, commitlint or CI jobs to make a pipeline pass. Exceptions go in `.trivyignore.yaml` or `.gitleaks.toml` with a statement, a narrow path and an expiry. Pin third-party CI actions to full commit SHAs.
- Do not push, publish, deploy or release without explicit authorization from a maintainer.
- No AI attribution in commits, PRs or code: nothing says an agent wrote or co-wrote a change. Product features for users of AI tools (`packages/mcp`, `skills/canvas`, the AI tools docs page, `llms.txt`) are documentation, not attribution.

## Plans and docs

- `docs/` is local scratch for specs and plans. It is gitignored. Never commit it.
- Public documentation lives in `apps/website`.
- The roadmap lives in Plane (Scala Suite workspace, project Canvas). Actionable work lives in GitHub Issues on `LunarLabsLLC/Canvas`. Link commits and PRs to issues with `Refs: #N`.

## Where code lives

| Path                | Contents                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `packages/tokens`   | Design tokens, the single source for colour, type, space, radius, shadow, motion. Exports CSS variables, JSON, TS, Tailwind. |
| `packages/css`      | Framework-free CSS components built on tokens.                                                                               |
| `packages/icons`    | Original SVG icons. Source SVGs plus generated React, sprite and raw outputs. No React needed for raw SVG.                   |
| `packages/ui`       | React components. Shared behaviour in `src/internal`.                                                                        |
| `packages/motion`   | Animations, animated components, effects.                                                                                    |
| `packages/themes`   | Predefined themes and theme tooling.                                                                                         |
| `packages/blocks`   | Full interface sections.                                                                                                     |
| `packages/registry` | Machine-readable component registry.                                                                                         |
| `packages/cli`      | `canvas` installation CLI.                                                                                                   |
| `packages/mcp`      | Read-only MCP server for the registry, icons, themes and docs data. Bundles the website's reference data at build time.      |
| `apps/website`      | Public site and docs (Astro). Studio is the `/studio/` route.                                                                |
| `apps/playground`   | Canvas Studio configuration.                                                                                                 |
| `skills/canvas`     | Agent skill for building with Canvas.                                                                                        |
| `brand/`            | Logo, mark, wordmark, palette, brand guidelines.                                                                             |

The runtime is Bun workspaces, and TypeScript uses the native 7.x compiler.

## Who leads what

| Area                                                                                | Model                                                                                                    |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Visual direction, branding, components, icons, motion, accessibility reviews        | GPT-6.3 Astra (xhigh) leads, Claude Opus 5.6 (xhigh) and Claude Fable 5.2 (xhigh) collaborate and review |
| Core engineering, package architecture, tooling, compatibility, tests, distribution | Claude Opus 5.6                                                                                          |
| Technical documentation and component references                                    | Claude Sonnet 5.6                                                                                        |
| Changelogs, README upkeep, routine docs                                             | Claude Haiku 5.5                                                                                         |

## Taste

- No code comments. Names carry the meaning.
- Inferred types over annotations. `any` is the enemy.
- Derive in render and act in handlers. React effects only synchronise with external systems.
- Native elements first: `<dialog>`, `popover`, `<input type="date">` and CSS before JavaScript.
- Motion is purposeful and respects `prefers-reduced-motion`. No continuously repainting animations.
- No pure-black dark modes, purple gradients or glassmorphism.
