#!/usr/bin/env node

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { afterEach, test } = require('node:test');

const VALIDATOR = path.join(__dirname, 'validate-artifact-paths.js');
const sandboxes = [];

function makeSandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-validate-artifact-paths-test-'));
  const scriptsDir = path.join(root, 'scripts');
  fs.mkdirSync(scriptsDir, { recursive: true });
  fs.copyFileSync(VALIDATOR, path.join(scriptsDir, 'validate-artifact-paths.js'));
  sandboxes.push(root);
  return root;
}

function writeFile(root, relativePath, content) {
  const file = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function run(root) {
  return spawnSync(process.execPath, [path.join(root, 'scripts', 'validate-artifact-paths.js')], {
    cwd: root,
    encoding: 'utf8',
  });
}

afterEach(() => {
  for (const root of sandboxes.splice(0)) {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('passes when every guarded file uses the canonical spec path', () => {
  const root = makeSandbox();
  writeFile(root, '.claude/commands/spec.md', 'Add the rules to `SPEC.md`.\n');
  writeFile(root, '.gemini/commands/spec.toml', 'prompt = "Add the rules to `SPEC.md`."\n');
  writeFile(root, 'commands/spec.toml', 'prompt = "Add the rules to `SPEC.md`."\n');
  writeFile(root, 'skills/humani-md/SKILL.md', 'Save it as `SPEC.md`.\n');
  writeFile(root, 'skills/spec-driven-development/SKILL.md', 'Extend `SPEC.md`.\n');

  const result = run(root);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /5 files checked — 0 error\(s\) — PASSED/);
});

test('fails when one file drifts to an unapproved spec path (the #93 regression)', () => {
  const root = makeSandbox();
  writeFile(root, 'skills/humani-md/SKILL.md', 'Save it as `SPEC.md`.\n');
  writeFile(root, 'skills/spec-driven-development/SKILL.md', 'Save the spec to `docs/features/[feature-name]/spec.md`.\n');

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /docs\/features\/\[feature-name\]\/spec\.md/);
  assert.match(result.stdout, /1 error\(s\) — FAILED/);
});

test('fails when a guarded file brings back a plan or to-do file', () => {
  const root = makeSandbox();
  writeFile(root, 'skills/spec-driven-development/SKILL.md', 'Save the plan to `tasks/plan.md` and `tasks/todo.md`.\n');

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /tasks\/plan\.md/);
  assert.match(result.stdout, /tasks\/todo\.md/);
});

test('fails when the old companion path comes back', () => {
  const root = makeSandbox();
  writeFile(root, 'skills/humani-md/SKILL.md', 'Expand it into `docs/SPEC.md`.\n');

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /docs\/SPEC\.md/);
});

test('reports the offending file and line number', () => {
  const root = makeSandbox();
  writeFile(root, '.claude/commands/spec.md', 'Intro line.\nSave the spec to `spec.md` in the root.\n');

  const result = run(root);

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /\.claude\/commands\/spec\.md/);
  assert.match(result.stdout, /L2:/);
});

test('ignores other markdown references and lookalike filenames', () => {
  const root = makeSandbox();
  writeFile(
    root,
    'skills/spec-driven-development/SKILL.md',
    'See `SKILL.md` and `references/security-checklist.md`. Name modules `SPEC-billing.md`. Attach `test-plan.md` and `release_todo.md`.\n',
  );

  const result = run(root);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /1 files checked — 0 error\(s\) — PASSED/);
});

test('skips guarded files that do not exist', () => {
  const root = makeSandbox();
  writeFile(root, '.claude/commands/spec.md', 'Save the spec as `SPEC.md`.\n');

  const result = run(root);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /1 files checked — 0 error\(s\) — PASSED/);
});

// validate-commands.js deliberately does not compare prompt bodies, so each
// host's copy of the command has to be guarded on its own.
for (const file of ['.gemini/commands/spec.toml', 'commands/spec.toml']) {
  test(`fails when ${file} drifts while the Claude Code copy stays canonical`, () => {
    const root = makeSandbox();
    writeFile(root, '.claude/commands/spec.md', 'Save the spec as `SPEC.md` in the project root.\n');
    writeFile(root, file, 'description = "Spec"\n\nprompt = \"\"\"\nSave the spec to `specs/[name]/spec.md`.\n\"\"\"\n');

    const result = run(root);

    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /L4: specs\/\[name\]\/spec\.md/);
    assert.match(result.stdout, /1 error\(s\) — FAILED/);
  });
}
