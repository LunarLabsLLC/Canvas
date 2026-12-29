# Canvas CLI

Adds Canvas components, styles, icons and themes to a project as source files you own. Works with Next.js, Astro, Vite with React and plain HTML, on Node.js 22.13 or later.

Run it in your project:

```sh
npx @lunarlabs/canvas init
npx @lunarlabs/canvas add button dialog
```

In the table below, `canvas` stands for `npx @lunarlabs/canvas`. Installing the package globally with `npm install -g @lunarlabs/canvas` gives you that command.

| Command                    | What it does                                             |
| -------------------------- | -------------------------------------------------------- |
| `canvas init`              | Detects your setup, writes `canvas.json` and base styles |
| `canvas add <items...>`    | Installs items with everything they depend on            |
| `canvas list`              | Shows the items in the registry                          |
| `canvas search <words...>` | Finds items by name, title or description                |
| `canvas diff <item>`       | Compares an installed item with the registry             |
| `canvas update [items...]` | Updates the named items, or all of them                  |
| `canvas doctor`            | Checks settings, styles, packages and installed files    |

`canvas <command> --help` lists the options.

## Your changes

`canvas.lock.json` stores a hash of each installed file. Commit it with your code. Files you haven't changed update without questions. When you and the registry both changed a file, the command shows the difference and asks whether to keep yours, replace it or write the new version beside it. Without a terminal it stops and writes nothing, unless you pass `--force`.

`--dry-run` shows the plan for `init`, `add` and `update` without writing.

## Settings

`canvas.json` follows `schema/canvas.json`. Set `registry` to a local path, a `file:` URL or an `https:` URL to install from another registry. Leave it out to use the one shipped with the CLI.

Items are source code that runs in your project, and an item can ask for npm packages. Only use a registry you trust, and check the `registry` setting before you run the CLI in a project you didn't write. `canvas diff <item>` and `--dry-run` show what would change. Control characters in registry files are printed as `\u{…}`, so a diff can't hide text.

The CLI never writes outside the project folder, also when a folder in it is a link that leads elsewhere.

With `typescript` set to `false`, components are installed as JavaScript. With `aliases` set to `null`, they use relative imports.
