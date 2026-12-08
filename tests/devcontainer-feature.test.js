import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FEATURE = path.join(ROOT, 'devcontainer-feature', 'install.sh');
const MARKER = 'Always kill the terminal';

// The feature's install.sh writes apply.sh into /usr/local/share at image build
// time. Pull the apply.sh body out of its heredoc so the same code that ships
// can be run here against a temporary workspace folder.
function applyScript() {
  const src = fs.readFileSync(FEATURE, 'utf8');
  const start = src.indexOf("<<'APPLY'\n");
  const end = src.lastIndexOf('\nAPPLY\n');
  assert.ok(start > 0 && end > start, 'could not find the apply.sh heredoc');
  return src.slice(start + "<<'APPLY'\n".length, end + 1);
}

function apply(agents, cwd) {
  const file = path.join(cwd, '..', `apply-${path.basename(cwd)}.sh`);
  fs.writeFileSync(file, applyScript());
  try {
    const r = spawnSync('bash', [file], { cwd, env: { ...process.env, AGENTS: agents }, input: '', encoding: 'utf8', timeout: 30000 });
    return { status: r.status, output: (r.stdout || '') + (r.stderr || '') };
  } finally {
    fs.rmSync(file, { force: true });
  }
}

function withDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'akt-dc-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('feature install.sh is valid bash', () => {
  const r = spawnSync('bash', ['-n', FEATURE], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('agents=all writes the five instruction files', () => {
  withDir((dir) => {
    const r = apply('all', dir);
    assert.equal(r.status, 0, r.output);
    for (const f of ['.github/copilot-instructions.md', 'CLAUDE.md', 'GEMINI.md', 'AGENTS.md', '.cursorrules']) {
      assert.ok(fs.readFileSync(path.join(dir, f), 'utf8').includes(MARKER), f);
    }
  });
});

test('a single agent option writes only that file, and running twice does not duplicate', () => {
  withDir((dir) => {
    assert.equal(apply('claude', dir).status, 0);
    assert.equal(apply('claude', dir).status, 0);
    assert.equal(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').split(MARKER).length - 1, 1);
    assert.deepEqual(fs.readdirSync(dir), ['CLAUDE.md']);
  });
});

test('an unknown agents option exits 1', () => {
  withDir((dir) => {
    const r = apply('nope', dir);
    assert.equal(r.status, 1);
    assert.match(r.output, /Unknown agents option: nope/);
  });
});

test('the feature manifest options match the cases apply.sh handles', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'devcontainer-feature', 'devcontainer-feature.json'), 'utf8'));
  for (const option of manifest.options.agents.enum) {
    withDir((dir) => {
      assert.equal(apply(option, dir).status, 0, option);
    });
  }
});
