#!/usr/bin/env node

'use strict';

// Runs scripts/setup.sh in a temporary home against a stand-in `claude`, so
// nothing is installed and no network is used. What these tests protect is the
// owner's playbook: reruns must be safe and edits must never be overwritten.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { afterEach, test } = require('node:test');

const ROOT = path.join(__dirname, '..');
const sandboxes = [];

function makeSandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flow setup test ')); // the spaces are deliberate
  sandboxes.push(root);
  const at = (...parts) => path.join(root, ...parts);
  const write = (file, content, mode) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content, { mode });
  };

  fs.mkdirSync(at('home'), { recursive: true });
  write(at('flow/scripts/setup.sh'), fs.readFileSync(path.join(ROOT, 'scripts/setup.sh')), 0o755);
  write(at('flow/playbooks/flow.md'), 'version one\n');
  // Stand-in for p-stack's checker: it fails when the playbook says "broken".
  write(at('pstack/skills/poteto-mode/scripts/check-playbooks.mjs'), `
    import { readFileSync } from 'node:fs';
    import { homedir } from 'node:os';
    if (readFileSync(homedir() + '/.agents/playbooks/flow.md', 'utf8').includes('broken')) {
      console.error('step text not found');
      process.exitCode = 1;
    }`);
  write(at('plugins.json'), JSON.stringify([
    { id: 'pstack@pstack-claude', scope: 'user', version: '1.0.3', installPath: at('pstack') },
    { id: 'flow@flow', scope: 'user', version: '9.9.9', installPath: at('flow') },
  ]));
  write(at('bin/claude'), `#!/bin/sh
if [ "$2" = list ]; then cat "$SANDBOX/plugins.json"; else echo "$@" >> "$SANDBOX/calls.log"; fi
`, 0o755);

  return {
    source: at('flow/playbooks/flow.md'),
    playbook: at('home/.agents/playbooks/flow.md'),
    calls: () => fs.readFileSync(at('calls.log'), 'utf8'),
    flowRepo: () => fs.realpathSync(at('flow')),
    run: (env = {}) => spawnSync('bash', [at('flow/scripts/setup.sh')], {
      encoding: 'utf8',
      env: {
        ...process.env,
        HOME: at('home'),
        SANDBOX: root,
        PATH: `${at('bin')}${path.delimiter}${process.env.PATH}`,
        ...env,
      },
    }),
  };
}

const read = (file) => fs.readFileSync(file, 'utf8');

function runOk(box) {
  const result = box.run();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}

afterEach(() => {
  for (const root of sandboxes.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

test('a first run installs p-stack, this copy of Flow and the playbook', () => {
  const box = makeSandbox();
  runOk(box);

  assert.match(box.calls(), /marketplace add michael-denyer\/pstack-claude\n/);
  assert.match(box.calls(), /install pstack@pstack-claude\n/);
  assert.ok(box.calls().includes(`marketplace add ${box.flowRepo()}\n`), box.calls());
  assert.match(box.calls(), /install flow@flow\n/);
  assert.equal(read(box.playbook), 'version one\n');
});

test('a second run changes nothing', () => {
  const box = makeSandbox();
  runOk(box);
  const output = runOk(box);

  assert.match(output, /Already up to date/);
  assert.equal(read(box.playbook), 'version one\n');
});

test('an untouched playbook is updated to the new version', () => {
  const box = makeSandbox();
  runOk(box);
  fs.writeFileSync(box.source, 'version two\n');
  const output = runOk(box);

  assert.match(output, /Updated /);
  assert.equal(read(box.playbook), 'version two\n');
});

test('an edited playbook is kept, every time, and the script says so', () => {
  const box = makeSandbox();
  runOk(box);
  fs.writeFileSync(box.playbook, 'my edits\n');
  fs.writeFileSync(box.source, 'version two\n');

  for (let i = 0; i < 2; i++) {
    const output = runOk(box);
    assert.match(output, /KEPT YOUR VERSION/);
    assert.match(output, /your edited playbook was kept/);
    assert.equal(read(box.playbook), 'my edits\n');
  }
});

test('a playbook that was there before the first run is kept', () => {
  const box = makeSandbox();
  fs.mkdirSync(path.dirname(box.playbook), { recursive: true });
  fs.writeFileSync(box.playbook, 'written by hand\n');

  assert.match(runOk(box), /KEPT YOUR VERSION/);
  assert.equal(read(box.playbook), 'written by hand\n');
});

test('a linked playbook is never written through', () => {
  const box = makeSandbox();
  runOk(box);
  const target = path.join(path.dirname(box.playbook), 'elsewhere.txt');
  fs.renameSync(box.playbook, target);
  fs.symlinkSync(target, box.playbook);
  fs.writeFileSync(box.source, 'version two\n');

  assert.match(runOk(box), /KEPT YOUR VERSION/);
  assert.equal(read(target), 'version one\n');
});

test('fails when the playbook no longer fits p-stack', () => {
  const box = makeSandbox();
  fs.writeFileSync(box.source, 'broken\n');
  const result = box.run();

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /step text not found/);
  assert.match(result.stderr, /does not fit p-stack 1\.0\.3/);
  assert.doesNotMatch(result.stdout, /Done\./);
});

test('names the missing tool before changing anything', () => {
  const box = makeSandbox();
  // Only what the script needs before its check, so a real `claude` elsewhere
  // on this machine can never be found and run.
  const bare = path.join(sandboxes.at(-1), 'bare-bin');
  fs.mkdirSync(bare);
  for (const tool of ['bash', 'dirname']) {
    const found = spawnSync('sh', ['-c', `command -v ${tool}`], { encoding: 'utf8' }).stdout.trim();
    fs.symlinkSync(found, path.join(bare, tool));
  }
  const result = box.run({ PATH: bare });

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /'claude' is not installed/);
  assert.equal(fs.existsSync(path.dirname(box.playbook)), false);
});
