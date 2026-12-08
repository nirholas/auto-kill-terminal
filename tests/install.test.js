import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = path.join(ROOT, 'install.sh');
const MARKER = 'Always kill the terminal';

function install(args, cwd) {
  const r = spawnSync('bash', [INSTALL, ...args], { cwd, input: '', encoding: 'utf8', timeout: 30000 });
  const output = (r.stdout || '') + (r.stderr || '');
  return { status: r.status, output, plain: output.replace(/\x1b\[[0-9;]*m/g, '') };
}

function withDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'akt-test-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');
const count = (text, needle) => text.split(needle).length - 1;

test('--help exits 0 and documents every target flag', () => {
  withDir((dir) => {
    const r = install(['--help'], dir);
    assert.equal(r.status, 0, r.output);
    for (const flag of ['--dry-run', '--force', '--dir', '--all', '--check', '--copilot', '--claude', '--gemini', '--cursor', '--windsurf', '--cline']) {
      assert.ok(r.plain.includes(flag), `help does not mention ${flag}`);
    }
  });
});

test('with no agent files it creates copilot-instructions.md and CLAUDE.md', () => {
  withDir((dir) => {
    const r = install([], dir);
    assert.equal(r.status, 0, r.output);
    assert.ok(read(dir, '.github/copilot-instructions.md').includes(MARKER));
    assert.ok(read(dir, 'CLAUDE.md').includes('isBackground: true'));
    assert.equal(fs.existsSync(path.join(dir, 'GEMINI.md')), false);
  });
});

test('a second run is a no-op', () => {
  withDir((dir) => {
    install([], dir);
    const before = read(dir, 'CLAUDE.md');
    const r = install([], dir);
    assert.equal(r.status, 0, r.output);
    assert.match(r.plain, /already present/);
    assert.equal(read(dir, 'CLAUDE.md'), before);
  });
});

test('--force replaces the installed block instead of duplicating it', () => {
  withDir((dir) => {
    install(['--claude'], dir);
    install(['--claude', '--force'], dir);
    install(['--claude', '--force'], dir);
    assert.equal(count(read(dir, 'CLAUDE.md'), MARKER), 1);
  });
});

test('--force keeps the rest of the file and moves nothing else', () => {
  withDir((dir) => {
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# My project\n\nBuild with make.\n');
    install(['--claude'], dir);
    fs.appendFileSync(path.join(dir, 'CLAUDE.md'), '\n## After\n\nKeep me.\n');
    const r = install(['--claude', '--force'], dir);
    assert.equal(r.status, 0, r.output);
    const text = read(dir, 'CLAUDE.md');
    assert.equal(count(text, MARKER), 1);
    assert.ok(text.startsWith('# My project\n\nBuild with make.\n'));
    assert.ok(text.includes('## After\n\nKeep me.'));
  });
});

test('it appends to an existing file and preserves its content', () => {
  withDir((dir) => {
    fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Agents\n\nExisting guidance.\n');
    const r = install([], dir);
    assert.equal(r.status, 0, r.output);
    const text = read(dir, 'AGENTS.md');
    assert.ok(text.startsWith('# Agents\n\nExisting guidance.\n'));
    assert.equal(count(text, MARKER), 1);
  });
});

test('--dry-run reports what it would do and writes nothing', () => {
  withDir((dir) => {
    const r = install(['--dry-run', '--all'], dir);
    assert.equal(r.status, 0, r.output);
    assert.match(r.plain, /Would create CLAUDE\.md/);
    assert.deepEqual(fs.readdirSync(dir), []);
  });
});

test('--all creates the five documented files', () => {
  withDir((dir) => {
    assert.equal(install(['--all'], dir).status, 0);
    for (const f of ['.github/copilot-instructions.md', 'CLAUDE.md', 'GEMINI.md', 'AGENTS.md', '.cursorrules']) {
      assert.ok(read(dir, f).includes(MARKER), f);
    }
  });
});

test('--windsurf and --cline create their instruction files', () => {
  withDir((dir) => {
    const r = install(['--windsurf', '--cline'], dir);
    assert.equal(r.status, 0, r.output);
    assert.ok(read(dir, '.windsurfrules').includes(MARKER));
    assert.ok(read(dir, '.clinerules').includes(MARKER));
    assert.equal(fs.existsSync(path.join(dir, 'CLAUDE.md')), false);
  });
});

test('--dir targets another directory', () => {
  withDir((dir) => {
    const target = path.join(dir, 'project');
    fs.mkdirSync(target);
    const r = install(['--claude', '--dir', target], dir);
    assert.equal(r.status, 0, r.output);
    assert.ok(read(target, 'CLAUDE.md').includes(MARKER));
    assert.equal(fs.existsSync(path.join(dir, 'CLAUDE.md')), false);
  });
});

test('--dir with no value fails with a clear message', () => {
  withDir((dir) => {
    const r = install(['--dir'], dir);
    assert.equal(r.status, 1);
    assert.match(r.plain, /\[error\] --dir needs a directory/);
    assert.doesNotMatch(r.plain, /unbound variable/);
  });
});

test('--dir with a missing directory fails with a clear message', () => {
  withDir((dir) => {
    const missing = path.join(dir, 'nope');
    const r = install(['--dir', missing], dir);
    assert.equal(r.status, 1);
    assert.match(r.plain, /\[error\] Directory not found:/);
    assert.doesNotMatch(r.plain, /No such file or directory/);
  });
});

test('an unknown option exits 1', () => {
  withDir((dir) => {
    const r = install(['--bogus'], dir);
    assert.equal(r.status, 1);
    assert.match(r.plain, /Unknown option: --bogus/);
  });
});

test('every template carries the same five rules as the installer', () => {
  const rules = ['isBackground: true', MARKER, 'Do not reuse foreground shell sessions', 'may be hidden', 'kill it and create a new one'];
  for (const t of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'clinerules', 'copilot-instructions.md', 'cursorrules', 'windsurfrules']) {
    const text = fs.readFileSync(path.join(ROOT, 'templates', t), 'utf8');
    for (const rule of rules) {
      assert.ok(text.includes(rule), `templates/${t} is missing: ${rule}`);
    }
  }
});

test('--check exits 1 and writes nothing when the rules are missing', () => {
  withDir((dir) => {
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# Project\n');
    const r = install(['--check'], dir);
    assert.equal(r.status, 1, r.output);
    assert.match(r.plain, /\[missing\] CLAUDE\.md/);
    assert.equal(read(dir, 'CLAUDE.md'), '# Project\n');
  });
});

test('--check exits 0 once the rules are installed in every detected file', () => {
  withDir((dir) => {
    install(['--claude', '--gemini'], dir);
    const r = install(['--check'], dir);
    assert.equal(r.status, 0, r.output);
    assert.match(r.plain, /\[ok\] CLAUDE\.md/);
    assert.match(r.plain, /\[ok\] GEMINI\.md/);
  });
});

test('--check with no agent files at all fails', () => {
  withDir((dir) => {
    const r = install(['--check'], dir);
    assert.equal(r.status, 1, r.output);
    assert.deepEqual(fs.readdirSync(dir), []);
  });
});

test('--check honours explicit targets', () => {
  withDir((dir) => {
    install(['--claude'], dir);
    assert.equal(install(['--check', '--claude'], dir).status, 0);
    assert.equal(install(['--check', '--claude', '--cursor'], dir).status, 1);
  });
});
