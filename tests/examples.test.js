import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('examples/try-it.sh walks the whole install flow and exits 0', () => {
  const r = spawnSync('bash', [path.join(ROOT, 'examples', 'try-it.sh')], { input: '', encoding: 'utf8', timeout: 60000 });
  const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
  assert.equal(r.status, 0, out);
  assert.match(out, /Would append terminal rules to CLAUDE\.md/);
  assert.match(out, /CLAUDE\.md now has 1 copy of the rules/);
  assert.match(out, /\[missing\] GEMINI\.md/);
  assert.match(out, /CLAUDE\.md still has 1 copy of the rules/);
});
