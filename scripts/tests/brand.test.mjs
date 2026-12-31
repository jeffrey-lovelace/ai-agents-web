import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
// The previous name, as written in Spanish, in Portuguese or as part of an identifier or address.
const retiredName = /agentes[\s_-]*(a|à|sob)[\s_-]*medida/i;
const thisTest = 'scripts/tests/brand.test.mjs';
const textFile = /\.(bicep|bicepparam|cs|css|html|js|json|md|mjs|svg|ts|txt|xlf|yml)$/;

const read = (file) => readFileSync(new URL(file, root), 'utf8');

function trackedTextFiles() {
  const listed = execFileSync('git', ['ls-files', '-z'], { cwd: fileURLToPath(root) });
  return listed
    .toString()
    .split('\0')
    .filter((file) => textFile.test(file) && file !== thisTest);
}

test('no file brings back the retired brand name', () => {
  const offenders = trackedTextFiles().filter((file) => retiredName.test(read(file)));

  assert.deepEqual(offenders, []);
});

test('the retired name is recognised in its written forms', () => {
  for (const written of ['Agentes a medida', 'agentes-a-medida', 'AgentesAMedida']) {
    assert.match(written, retiredName);
  }
  assert.match('Agentes sob\nmedida', retiredName);
});

test('every logo file is announced as MyAgentHere', () => {
  const logos = trackedTextFiles().filter((file) => /(brand\/logo[^/]*|favicon)\.svg$/.test(file));

  assert.ok(logos.length >= 7);
  for (const logo of logos) {
    assert.match(read(logo), /aria-label="MyAgentHere"/, logo);
  }
});
