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

---

## The Problem

AI coding agents (GitHub Copilot, Claude Code, Gemini, Cursor, etc.) spawn terminal sessions every time they run a command. **They almost never clean up after themselves.**

In GitHub Codespaces, this is catastrophic:

| Symptom | Cause |
|---|---|
| 🧟 **Ghost terminals** | Foreground terminals get reused — stale sessions persist and silently block new ones |
| 👻 **Invisible accumulation** | Background terminals in Codespaces aren't shown in the UI panel |
| 🔄 **Infinite retries** | Agents hammer the same dead session instead of killing it and starting fresh |
| 🆔 **Lost terminal IDs** | Without `isBackground: true`, no terminal ID is returned — cleanup is impossible |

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

Builds a throwaway project, runs a dry run, install, `--check` (passing and failing) and `--force`, then deletes it. Verify your checkout with `npm test` (Node 18+, runs the installer and the devcontainer feature in temp directories).

More: [Getting started](docs/getting-started.md) | [Examples](docs/examples.md) | [Agent files](docs/agent-files.md) | [Dev containers](docs/devcontainers.md) | [Troubleshooting](docs/troubleshooting.md) | [llms.txt](llms.txt)

## Setup by Agent

<details>
<summary><b>🤖 GitHub Copilot</b> — <code>copilot-instructions.md</code></summary>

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
<summary><b>🧠 Claude Code</b> — <code>CLAUDE.md</code></summary>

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
<summary><b>💎 Gemini</b> — <code>GEMINI.md</code></summary>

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
<summary><b>🔮 Cursor / AGENTS.md</b> — Multi-agent projects</summary>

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
<summary><b>⚡ One-liners</b> — For inline prompt space</summary>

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
| Windsurf | `AGENTS.md` | ✅ |
| Aider | `.aider.conf.yml` | ✅ |
| Any agent using VS Code terminals | Any instruction file | ✅ |

## FAQ

<details>
<summary><b>Do I need to install anything?</b></summary>

No. This is just copy-paste text that goes into your agent instruction files. No packages, no extensions, no config.

</details>

<details>
<summary><b>Does this work outside Codespaces?</b></summary>

Yes. The terminal management rules work anywhere VS Code's terminal API is used. They're most critical in Codespaces because ghost terminals are invisible there, but they help everywhere.

</details>

<details>
<summary><b>What if my agent doesn't support instruction files?</b></summary>

You can include the rules in your prompt directly. Use the one-liner from the "One-liners" section above.

</details>

<details>
<summary><b>Will this break my agent's workflow?</b></summary>

No. Background terminals with `isBackground: true` behave the same as foreground terminals, except they don't block the shell and they return an ID for cleanup. The agent's commands still execute normally.

</details>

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
