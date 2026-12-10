<div align="center"> 

```
   █████╗ ██╗   ██╗████████╗ ██████╗       ██╗  ██╗██╗██╗     ██╗     
  ██╔══██╗██║   ██║╚══██╔══╝██╔═══██╗      ██║ ██╔╝██║██║     ██║     
  ███████║██║   ██║   ██║   ██║   ██║█████╗█████╔╝ ██║██║     ██║     
  ██╔══██║██║   ██║   ██║   ██║   ██║╚════╝██╔═██╗ ██║██║     ██║     
  ██║  ██║╚██████╔╝   ██║   ╚██████╔╝      ██║  ██╗██║███████╗███████╗
  ╚═╝  ╚═╝ ╚═════╝    ╚═╝    ╚═════╝       ╚═╝  ╚═╝╚═╝╚══════╝╚══════╝
                    ████████╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗     
                    ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║     
                       ██║   █████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║     
                       ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║     
                       ██║   ███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗
                       ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝
```

<h3>💀 Stop AI agents from leaving zombie terminals in your Codespace</h3>

<br>

<a href="https://github.com/nirholas/auto-kill-terminal/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-All%20Rights%20Reserved-blue.svg?style=for-the-badge&labelColor=000" alt="License" /></a>
<a href="https://github.com/nirholas/auto-kill-terminal/stargazers"><img src="https://img.shields.io/github/stars/nirholas/auto-kill-terminal?style=for-the-badge&logo=github&color=yellow&labelColor=000" alt="Stars" /></a>
<a href="https://github.com/nirholas/auto-kill-terminal/network/members"><img src="https://img.shields.io/github/forks/nirholas/auto-kill-terminal?style=for-the-badge&logo=github&color=purple&labelColor=000" alt="Forks" /></a>
<a href="#supported-agents"><img src="https://img.shields.io/badge/agents-Copilot%20·%20Claude%20·%20Gemini%20·%20Cursor-brightgreen?style=for-the-badge&labelColor=000" alt="Supported Agents" /></a>
<a href="https://github.com/nirholas/auto-kill-terminal/issues"><img src="https://img.shields.io/github/issues/nirholas/auto-kill-terminal?style=for-the-badge&labelColor=000" alt="Issues" /></a>
<a href="https://github.com/nirholas/auto-kill-terminal"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge&labelColor=000" alt="PRs Welcome" /></a>

<br><br>

<a href="#the-problem">Problem</a> · 
<a href="#the-fix">Fix</a> · 
<a href="#quick-start">Quick Start</a> · 
<a href="#setup-by-agent">Setup</a> · 
<a href="#why-background-terminals">How it Works</a> · 
<a href="#faq">FAQ</a>

<br>

<img src=".github/demo.svg" alt="auto-kill-terminal demo" width="800" />

</div>

# auto-kill-terminal

auto-kill-terminal is a one-file bash installer plus copy-paste templates that add five terminal management rules (use background terminals, always kill them) to the instruction files AI coding agents read (Copilot, Claude Code, Gemini, Cursor, Windsurf, Cline, AGENTS.md), so agents stop leaving zombie terminals behind in VS Code and GitHub Codespaces. It only reads and appends to markdown and rules files; it never starts or kills processes.

```bash
npx auto-kill-terminal --dry-run   # preview in the current project, writes nothing
npx auto-kill-terminal             # append the rules to the agent files it finds
```

---

## The Problem

AI coding agents (GitHub Copilot, Claude Code, Gemini, Cursor, etc.) spawn terminal sessions every time they run a command. **They almost never clean up after themselves.**

In GitHub Codespaces, this is catastrophic:

| Symptom | Cause |
|---|---|
| 🧟 **Ghost terminals** | Foreground terminals get reused: stale sessions persist and silently block new ones |
| 👻 **Invisible accumulation** | Background terminals in Codespaces aren't shown in the UI panel |
| 🔄 **Infinite retries** | Agents hammer the same dead session instead of killing it and starting fresh |
| 🆔 **Lost terminal IDs** | Without `isBackground: true`, no terminal ID is returned: cleanup is impossible |

**The result:** your Codespace fills with orphaned terminals → commands timeout → the agent gets confused → you waste tokens on retries.

## The Fix

Add terminal management rules to your agent instruction files. These **five bullet points** are all you need:

```markdown
## Terminal Management

- **Always use background terminals** (`isBackground: true`) for every command so a terminal ID is returned
- **Always kill the terminal** after the command completes, whether it succeeds or fails — never leave terminals open
- Do not reuse foreground shell sessions — stale sessions block future terminal operations in Codespaces
- In GitHub Codespaces, agent-spawned terminals may be hidden — they still work. Do not assume a terminal is broken if you cannot see it
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal
```

> **That's it.** Copy those 5 lines into whatever agent instruction file you use.

## Quick Start

auto-kill-terminal is a one-file bash installer plus copy-paste templates that add the five rules above to the instruction files AI coding agents read (Copilot, Claude Code, Gemini, Cursor, Windsurf, Cline, AGENTS.md).

```bash
git clone https://github.com/nirholas/auto-kill-terminal.git
cd your-project
bash ../auto-kill-terminal/install.sh --dry-run   # preview, writes nothing
bash ../auto-kill-terminal/install.sh             # append the rules
bash ../auto-kill-terminal/install.sh --check     # exit 1 if any agent file lacks the rules
```

With no flags the installer appends to every agent file it finds in the project, or creates `.github/copilot-instructions.md` and `CLAUDE.md` if there are none. Re-running is safe: files that already have the rules are skipped.

| Flag | Effect |
|---|---|
| `--dry-run` | Show what would change, write nothing |
| `--check` | Print `[ok]` / `[missing]` per file, exit 1 if any is missing (CI-friendly, writes nothing) |
| `--force` | Replace the block this installer wrote earlier |
| `--dir PATH` | Work on another directory |
| `--all` | Copilot, Claude, Gemini, AGENTS.md and Cursor files |
| `--copilot` `--claude` `--gemini` `--cursor` `--windsurf` `--cline` | Only the named file(s) |

Or install from npm: `npx auto-kill-terminal --dry-run`. Prefer to do it by hand? Copy the five bullet points from "The Fix" into your existing instruction file.

### Try it without touching a real project

```bash
bash examples/try-it.sh
```

Builds a throwaway project, runs a dry run, install, `--check` (passing and failing) and `--force`, then deletes it. Verify your checkout with `npm test` (Node `^22.20.0` or `>=24.5.0`, runs the installer and the devcontainer feature in temp directories).

More: [Getting started](docs/getting-started.md) | [Examples](docs/examples.md) | [Agent files](docs/agent-files.md) | [Dev containers](docs/devcontainers.md) | [Troubleshooting](docs/troubleshooting.md) | [llms.txt](llms.txt)

## Setup by Agent

<details>
<summary><b>🤖 GitHub Copilot</b>: <code>copilot-instructions.md</code></summary>

```markdown
## Terminal Management
- **Always use background terminals** (`isBackground: true`) for every command so a terminal ID is returned
- **Always kill the terminal** after the command completes, whether it succeeds or fails — never leave terminals open
- Do not reuse foreground shell sessions — stale sessions block future terminal operations in Codespaces
- In GitHub Codespaces, agent-spawned terminals may be hidden — they still work. Do not assume a terminal is broken if you cannot see it
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal
```

</details>

<details>
<summary><b>🧠 Claude Code</b>: <code>CLAUDE.md</code></summary>

```markdown
### Terminal Management
- **Always use background terminals** (`isBackground: true`) for every command so a terminal ID is returned
- **Always kill the terminal** after the command completes, whether it succeeds or fails — never leave terminals open
- Do not reuse foreground shell sessions — stale sessions block future terminal operations in Codespaces
- In GitHub Codespaces, agent-spawned terminals may be hidden — they still work. Do not assume a terminal is broken if you cannot see it
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal
```

</details>

<details>
<summary><b>💎 Gemini</b>: <code>GEMINI.md</code></summary>

```markdown
### Terminal Management
- **Always use background terminals** (`isBackground: true`) for every command so a terminal ID is returned
- **Always kill the terminal** after the command completes, whether it succeeds or fails — never leave terminals open
- Do not reuse foreground shell sessions — stale sessions block future terminal operations in Codespaces
- In GitHub Codespaces, agent-spawned terminals may be hidden — they still work. Do not assume a terminal is broken if you cannot see it
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal
```

</details>

<details>
<summary><b>🔮 Cursor / AGENTS.md</b>: Multi-agent projects</summary>

```markdown
### Terminal Management
- **Always use background terminals** (`isBackground: true`) for every command so a terminal ID is returned
- **Always kill the terminal** after the command completes, whether it succeeds or fails — never leave terminals open
- Do not reuse foreground shell sessions — stale sessions block future terminal operations in Codespaces
- In GitHub Codespaces, agent-spawned terminals may be hidden — they still work. Do not assume a terminal is broken if you cannot see it
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal
```

</details>

<details>
<summary><b>⚡ One-liners</b>: For inline prompt space</summary>

Short:
```markdown
**Terminal rules:** Always use `isBackground: true` for every terminal command, then kill the terminal after.
```

Two-line:
```markdown
**Terminal management**: Always use background terminals (`isBackground: true`). Always kill terminals after use.
```

</details>

## Why Background Terminals?

| Approach | Terminal ID returned? | Can be killed? | Blocks shell? |
|---|:---:|:---:|:---:|
| `isBackground: false` | ❌ | ❌ | ✅ |
| `isBackground: true` | ✅ | ✅ (`kill_terminal`) | ❌ |

Background terminals return an ID that the agent can pass to `kill_terminal` (or `await_terminal` → `kill_terminal`). Without that ID, there's no way to clean up.

```
  Agent                                Terminal
    |                                      |
    |-- run_in_terminal -----------------> | (isBackground: true)
    |   <-- terminal_id: a7b3c9d1          |
    |                                      |
    |-- await_terminal ------------------> | (wait for completion)
    |   <-- output + exit code             |
    |                                      |
    |-- kill_terminal -------------------> | x_x
    |                                      X
    |
    |-- (clean slate for next command)
```

## Supported Environments

| Environment | Status |
|---|:---:|
| GitHub Codespaces | ✅ |
| VS Code (local) | ✅ |
| VS Code (remote SSH) | ✅ |
| VS Code (WSL) | ✅ |
| Any VS Code terminal API consumer | ✅ |

<h2 id="supported-agents">Supported Agents</h2>

| Agent | Instruction File | Status |
|---|---|:---:|
| GitHub Copilot | `copilot-instructions.md` | ✅ |
| Claude Code | `CLAUDE.md` | ✅ |
| Gemini | `GEMINI.md` | ✅ |
| Cursor | `AGENTS.md` / `.cursorrules` | ✅ |
| Windsurf | `.windsurfrules` | ✅ |
| Aider | `.aider.conf.yml` (paste by hand, the installer has no flag for it) | manual |
| Any agent using VS Code terminals | Any instruction file | ✅ |

## FAQ

### Do I need to install anything?

Only `bash`. Run `install.sh` from a clone, or `npx auto-kill-terminal` from npm. The rules themselves are plain markdown, so you can also paste the five bullet points from "The Fix" into any instruction file by hand.

### Which agent files does the installer change?

With no flags it appends to whichever of `.github/copilot-instructions.md`, `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `.cursorrules`, `.windsurfrules` and `.clinerules` already exist in the project. If none exist it creates `.github/copilot-instructions.md` and `CLAUDE.md`. `--all` creates the Copilot, Claude, Gemini, AGENTS.md and Cursor files; `--copilot`, `--claude`, `--gemini`, `--cursor`, `--windsurf` and `--cline` pick files individually.

### Is it safe to run twice?

Yes. A file that already contains the rules is skipped. `--force` removes the block this installer wrote earlier and appends a fresh copy, so the rules are never duplicated. `--dry-run` shows the plan and writes nothing.

### How do I check in CI that the rules are present?

Run `bash install.sh --check` (or `npx auto-kill-terminal --check`). It prints `[ok]` or `[missing]` per file and exits 1 if any file lacks the rules. It writes nothing.

### Does it kill any terminals for me?

No. The installer never starts, signals or kills processes. It adds instructions that tell the agent to run commands with `isBackground: true`, so a terminal ID comes back, and to kill that terminal after every command.

### Does this work outside Codespaces?

Yes. The rules apply wherever an agent runs terminal commands in VS Code. Codespaces is where the problem is worst, because background terminals the agent starts are not shown in the terminal panel, so leftovers pile up unseen.

### What if my agent has no instruction file?

Paste the one-liner from "One-liners" into the prompt, or put the five rules in the file your agent does read. `docs/agent-files.md` lists where each agent looks.

### Can I use it in my own project?

Read [LICENSE](LICENSE) first. It is an all-rights-reserved notice, so ask the author before copying or redistributing the code.

## Contributing

Contributions are welcome! If you've found terminal management tricks for other agents or environments, please open a PR.

1. Fork the repo
2. Create your branch: `git checkout -b feat/my-improvement`
3. Commit: `git commit -m "✨ feat: add support for X agent"`
4. Push: `git push origin feat/my-improvement`
5. Open a Pull Request

## License

All rights reserved. See [LICENSE](LICENSE).

## Documentation

Full documentation site: **https://nirholas.github.io/auto-kill-terminal/**

- [Getting started](docs/getting-started.md) covers install and first run.
- [Examples](docs/examples.md) has copy-paste snippets.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/auto-kill-terminal&type=Date)](https://www.star-history.com/#nirholas/auto-kill-terminal&Date)

<!-- three.ws:growth -->
## Support the project

If auto-kill-terminal saves you time, **[star it on GitHub](https://github.com/nirholas/auto-kill-terminal)**. Stars are how other developers and AI agents find the repositories worth trusting, and they cost you one click.

Know someone who would use it? [Post on X](https://twitter.com/intent/tweet?text=auto-kill-terminal%3A%20%F0%9F%A4%AF%20Stop%20AI%20agents%20from%20leaving%20zombie%20terminals%20in%20GitHub%20Codespaces%20%26%20VS%20Code&url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fauto-kill-terminal) · [Share on Bluesky](https://bsky.app/intent/compose?text=auto-kill-terminal%3A%20%F0%9F%A4%AF%20Stop%20AI%20agents%20from%20leaving%20zombie%20terminals%20in%20GitHub%20Codespaces%20%26%20VS%20Code%20https%3A%2F%2Fgithub.com%2Fnirholas%2Fauto-kill-terminal) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fauto-kill-terminal) · [Submit to Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Fnirholas%2Fauto-kill-terminal&t=auto-kill-terminal%3A%20%F0%9F%A4%AF%20Stop%20AI%20agents%20from%20leaving%20zombie%20terminals%20in%20GitHub%20Codespaces%20%26%20VS%20Code) · [Share on Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fauto-kill-terminal&title=auto-kill-terminal%3A%20%F0%9F%A4%AF%20Stop%20AI%20agents%20from%20leaving%20zombie%20terminals%20in%20GitHub%20Codespaces%20%26%20VS%20Code)

## Built for AI agents too

Coding agents and LLM tooling can read this repo directly: [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [llms-full.txt](./llms-full.txt). Point an agent at `https://github.com/nirholas/auto-kill-terminal` and it has the context it needs.

## More from the same author

- [All repositories by nirholas](https://github.com/nirholas/nirholas#readme): the full catalog, grouped by topic
- [three.ws](https://three.ws): the platform for 3D AI agents with Solana wallets, a skill marketplace and x402 payments
- Questions or ideas: [open an issue](https://github.com/nirholas/auto-kill-terminal/issues) or [start a discussion](https://github.com/nirholas/auto-kill-terminal/discussions)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=nirholas/auto-kill-terminal)](https://github.com/nirholas/auto-kill-terminal/graphs/contributors)

<!-- /three.ws:growth -->

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
