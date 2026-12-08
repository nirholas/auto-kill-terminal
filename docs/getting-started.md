# Getting started with auto-kill-terminal

auto-kill-terminal gives AI coding agents (GitHub Copilot, Claude Code, Gemini, Cursor, Windsurf, Cline) a short set of terminal management rules, so they use background terminals and kill them after every command instead of leaving zombie terminals behind in VS Code and GitHub Codespaces. The installer is one bash script that appends those rules to your agent instruction files.

## Install the rules into a project

From a clone (needs only `bash`):

```bash
git clone https://github.com/nirholas/auto-kill-terminal.git
cd your-project
bash ../auto-kill-terminal/install.sh --dry-run   # preview, writes nothing
bash ../auto-kill-terminal/install.sh             # append the rules
```

With no flags the script appends the rules to every agent file it finds in the project (`.github/copilot-instructions.md`, `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `.cursorrules`, `.windsurfrules`, `.clinerules`). If it finds none it creates `.github/copilot-instructions.md` and `CLAUDE.md`.

Or from npm, which exposes the same script as a `auto-kill-terminal` command:

```bash
npm install --save-dev auto-kill-terminal
npx auto-kill-terminal --dry-run
```

## Options

| Flag | Effect |
|---|---|
| `--dry-run` | Show what would change, write nothing |
| `--check` | Report `[ok]` or `[missing]` per file and exit 1 if any lacks the rules. Writes nothing, so it is safe in CI |
| `--force` | Replace the block this installer wrote earlier instead of skipping the file |
| `--dir PATH` | Work on another directory |
| `--all` | Create Copilot, Claude, Gemini, AGENTS.md and Cursor files |
| `--copilot` `--claude` `--gemini` `--cursor` `--windsurf` `--cline` | Only the named file(s) |

The script never touches terminals or processes. It only reads and appends to markdown and rules files.

## See it work in a throwaway project

```bash
bash examples/try-it.sh
```

[`examples/try-it.sh`](../examples/try-it.sh) builds a temporary project, runs a dry run, the install, `--check`, a failing `--check`, and a `--force` reinstall, then deletes the project. The same script is run by the test suite.

## Verify your checkout

```bash
npm test
```

runs `node --test tests/*.test.js` against the real installer and the devcontainer feature's `apply.sh`.

## Next steps

- [Examples](./examples.md) has recipes for CI, devcontainers and team setups.
- [Agent files](./agent-files.md) explains which file each agent reads.
- [Troubleshooting](./troubleshooting.md) covers the symptoms the rules fix.
- Found a problem? [Open an issue](https://github.com/nirholas/auto-kill-terminal/issues).
