# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- `install.sh --check`: report `[ok]` or `[missing]` per agent file and exit 1 when the rules are absent, for CI
- `install.sh --windsurf` and `--cline` flags
- `examples/try-it.sh`, a runnable tour of the installer in a throwaway project
- Test suite (`npm test`) covering the installer and the devcontainer feature

### Fixed

- `install.sh --force` appended a second copy of the rules instead of replacing the earlier block
- `install.sh --dir` with a missing value or a nonexistent directory now fails with a clear message

### Changed

- Rewrote `docs/getting-started.md`, `docs/examples.md` and `llms.txt` to match what the installer does

## [1.0.0] - 2026-02-08

### Added

- Initial release
- Terminal management rules (5 bullet points)
- Templates for GitHub Copilot, Claude Code, Gemini, Cursor, Windsurf, Cline
- Multi-agent shared rules template (AGENTS.md)
- Short-form inline snippets
- One-liner install script with `--dry-run` support
- `llms.txt` and `llms-full.txt` for AI agent discovery
- Comprehensive FAQ
- Agent compatibility table

