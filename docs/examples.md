# auto-kill-terminal examples

Each recipe runs as written. `install.sh` is in the root of this repository; adjust the path to where you cloned it. The whole flow in one command: `bash examples/try-it.sh`.

## Install into every agent file at once

```bash
bash auto-kill-terminal/install.sh --all --dir ./my-project
```

Creates (or appends to) `.github/copilot-instructions.md`, `CLAUDE.md`, `GEMINI.md`, `AGENTS.md` and `.cursorrules`.

## Install for one agent only

```bash
bash auto-kill-terminal/install.sh --claude
bash auto-kill-terminal/install.sh --windsurf --cline
```

## Keep existing content

The rules are appended after whatever the file already contains, so project notes are preserved. Running the installer again skips files that already have the rules.

## Fail CI when the rules go missing

`--check` exits 1 if any detected agent file lacks the rules and never writes anything:

```bash
bash auto-kill-terminal/install.sh --check              # every agent file found in the project
bash auto-kill-terminal/install.sh --check --claude     # a specific file; missing file counts as missing
```

## Update the rules in place

```bash
bash auto-kill-terminal/install.sh --force --claude
```

`--force` removes the block this installer wrote earlier (an exact match) and appends the current one, so the file never ends up with two copies. A hand-edited block is left alone and the current block is appended after it.

## Dev container and Codespaces

Install on container creation:

```json
{
  "postCreateCommand": "curl -fsSL https://raw.githubusercontent.com/nirholas/auto-kill-terminal/main/install.sh | bash -s -- --all"
}
```

or use the feature in [`devcontainer-feature/`](../devcontainer-feature/README.md), whose `agents` option is one of `all`, `copilot`, `claude`, `gemini`, `cursor`. See [devcontainers.md](./devcontainers.md).

## Paste the rules by hand

Copy [`templates/`](../templates) into your project under the name your agent reads (`CLAUDE.md`, `GEMINI.md`, `.cursorrules`, ...). [`templates/inline-short.md`](../templates/inline-short.md) has one-, two- and three-line versions for prompts.

## What the agent is asked to do

```text
Agent                                Terminal
    |-- run_in_terminal (isBackground: true) -->
    |   <-- terminal id
    |-- await_terminal ------------------------>
    |   <-- output + exit code
    |-- kill_terminal -------------------------> closed
```
