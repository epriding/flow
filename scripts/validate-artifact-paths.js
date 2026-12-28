#!/usr/bin/env node
/**
 * validate-artifact-paths.js
 *
 * Guards the spec against silent path drift.
 *
 * humani-md writes the one-page spec, spec-driven-development and the `/spec`
 * command add to the same file, and the build reads it back. If one of them
 * moves the spec without the others, the project ends up with two specs, and
 * nothing else in CI catches it (command parity only compares descriptions).
 *
 * This validator enforces one canonical spec path across those files. Flow
 * keeps no plan or to-do file of its own, so any plan.md or todo.md path in a
 * guarded file is drift too. Changing the convention means updating
 * ARTIFACT_ALLOWLIST *and* every guarded file in the same change; CI fails
 * until they agree.
 *
 * Scope is deliberately narrow: only spec/plan/todo artifacts, only the files
 * that define the spec workflow. It is not a general markdown path linter.
 *
 * Exit codes: 0 = all clear, 1 = one or more drifted paths.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// The only spec/plan/todo path the guarded files may name. To change the
// convention, edit this list and update every guarded file to match.
const ARTIFACT_ALLOWLIST = new Set([
  'SPEC.md', // the one-page spec, plus any exact rules below it
]);

// The files that write or extend the spec. Absent files are
// skipped, not failed: this validator checks path consistency, not presence.
//
// The command bodies exist once per host surface (validate-commands.js checks
// that the three sets stay in step on descriptions, but their prompt bodies
// are allowed to differ), so a producer or consumer can drift on one surface
// while the Claude Code copy stays correct. Every surface is guarded here.
const GUARDED_FILES = [
  '.claude/commands/spec.md',  // Claude Code
  '.gemini/commands/spec.toml', // Gemini CLI
  'commands/spec.toml',         // Antigravity, Codex, and other TOML-based hosts
  'skills/humani-md/SKILL.md',
  'skills/spec-driven-development/SKILL.md',
];

// Matches a path-like token ending in a spec/plan/todo artifact filename,
// including an optional directory prefix with bracket placeholders like
// docs/features/[feature-name]/spec.md. Case-insensitive so SPEC.md and a
// drifted spec.md are both caught, then compared against the allowlist. The
// lookbehind keeps the match from starting mid-word, so `test-plan.md` or
// `release_todo.md` are not mistaken for a drifted `plan.md` / `todo.md`.
const ARTIFACT_RE = /(?<![A-Za-z0-9._[\]-])(?:[A-Za-z0-9._[\]-]+\/)*(?:spec|plan|todo)\.md/gi;

function findViolations(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return null; // skipped

  const violations = [];
  const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    const matches = line.match(ARTIFACT_RE);
    if (!matches) return;
    for (const match of matches) {
      if (!ARTIFACT_ALLOWLIST.has(match)) {
        violations.push({ line: i + 1, match });
      }
    }
  });
  return violations;
}

function main() {
  console.log('Checking spec/plan/todo artifact paths...\n');

  let checked = 0;
  let errors = 0;

  for (const relPath of GUARDED_FILES) {
    const violations = findViolations(relPath);
    if (violations === null) continue; // file not present, skip
    checked++;

    if (violations.length === 0) {
      console.log(`  ✓  ${relPath}`);
    } else {
      console.log(`  ✗  ${relPath}`);
      for (const { line, match } of violations) {
        console.log(`       L${line}: ${match} — not an approved spec/plan/todo artifact path`);
        errors++;
      }
    }
  }

  const status = errors > 0 ? 'FAILED' : 'PASSED';
  console.log(`\n${checked} files checked — ${errors} error(s) — ${status}`);

  if (errors > 0) {
    console.log('\nThe spec workflow expects one spec path.');
    console.log('Either use a path from ARTIFACT_ALLOWLIST, or change the convention');
    console.log('across every guarded file and update the allowlist in the same change.');
    process.exit(1);
  }
}

main();
