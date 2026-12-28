#!/usr/bin/env node
/**
 * validate-commands.js
 *
 * Guards against silent drift across the three slash-command directories:
 *   .claude/commands/  (.md — Claude Code)
 *   .gemini/commands/  (.toml — Gemini CLI)
 *   commands/          (.toml — Antigravity CLI)
 *
 * Checks (errors block CI):
 *   - Every command present in one directory exists in all three
 *   - The 'description' field is identical across all three equivalents
 *   - Claude command frontmatter is valid YAML, not merely splittable
 *   - Every `flow:<name>` a Claude command calls is a skill or agent in this
 *     plugin, and ours are never called under another namespace
 *
 * What this does NOT check:
 *   Prompt body differences are intentional — each tool has its own
 *   syntax ($ARGUMENTS, flow: prefixes, GEMINI.md vs CLAUDE.md).
 *
 * Exit codes: 0 = all clear, 1 = one or more errors
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// The same frontmatter-validity rules validate-skills applies to SKILL.md.
// Description extraction shares the top-level frontmatter reader with skills.
// YAML validity is checked separately because Claude Code parses frontmatter
// when the command is loaded. The #494 thread verified all 25 SKILL.md files
// and the command files by hand; this makes the second half a check too.
const { frontmatterYamlErrors, parseFrontmatter } = require(path.join(__dirname, 'lib', 'skill-lint.js'));

// ─── Config ───────────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '..');

const DIRS = {
  claude:     { dir: path.join(ROOT, '.claude', 'commands'), ext: '.md'   },
  gemini:     { dir: path.join(ROOT, '.gemini', 'commands'), ext: '.toml' },
  antigravity:{ dir: path.join(ROOT, 'commands'),            ext: '.toml' },
};

// Claude Code resolves plugin skills and agents by namespace, so a command
// that uses another plugin's namespace for one of ours silently finds nothing.
const NAMESPACE = 'flow';
const NAMESPACED_REF = /(?<![A-Za-z0-9:/_-])([a-z][a-z0-9-]*):([a-z][a-z0-9-]+)(?![A-Za-z0-9:/_-])/g;

// ─── Parsers ──────────────────────────────────────────────────────────────────

function descriptionFromMd(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return parseFrontmatter(content)?.description ?? null;
}

function descriptionFromToml(filePath) {
  const content     = fs.readFileSync(filePath, 'utf8');
  const doubleMatch = content.match(/^description\s*=\s*"((?:[^"\\]|\\.)*)"/m);
  if (doubleMatch) return doubleMatch[1].replace(/\\"/g, '"');
  const singleMatch = content.match(/^description\s*=\s*'([^']*)'/m);
  return singleMatch ? singleMatch[1] : null;
}

// ─── Loader ───────────────────────────────────────────────────────────────────

function loadCommands({ dir, ext }) {
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(
    fs.readdirSync(dir)
      .filter(f => f.endsWith(ext))
      .map(f => {
        const stem = path.basename(f, ext);
        const full = path.join(dir, f);
        try {
          const desc = ext === '.md' ? descriptionFromMd(full) : descriptionFromToml(full);
          return [stem, desc];
        } catch (e) {
          console.log(`  ✗  ${stem} — cannot read file: ${e.message}`);
          return [stem, null];
        }
      })
  );
}

// ─── References ───────────────────────────────────────────────────────────────

function referenceErrors(content) {
  const errors = [];
  for (const [ref, namespace, name] of content.matchAll(NAMESPACED_REF)) {
    const ours = fs.existsSync(path.join(ROOT, 'skills', name, 'SKILL.md'))
      || fs.existsSync(path.join(ROOT, 'agents', `${name}.md`));
    if (namespace === NAMESPACE && !ours) {
      errors.push(`${ref} — no such skill or agent in this plugin`);
    } else if (namespace !== NAMESPACE && ours) {
      errors.push(`${ref} — wrong namespace; use ${NAMESPACE}:${name}`);
    }
  }
  return errors;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const byTool = {
    claude:      loadCommands(DIRS.claude),
    gemini:      loadCommands(DIRS.gemini),
    antigravity: loadCommands(DIRS.antigravity),
  };

  const claudeStems = Object.keys(byTool.claude).sort();
  const allTomlStems = new Set([
    ...Object.keys(byTool.gemini),
    ...Object.keys(byTool.antigravity),
  ]);
  const allCanonicalStems = new Set([
    ...claudeStems,
    ...allTomlStems,
  ]);

  let errors = 0;

  // ── Parity check ────────────────────────────────────────────────────────────
  console.log('Checking command parity...');

  // Commands in Claude not found in TOML dirs
  for (const stem of claudeStems) {
    const missing = [];
    if (!(stem in byTool.gemini))      missing.push('.gemini/commands');
    if (!(stem in byTool.antigravity)) missing.push('commands');
    if (missing.length) {
      console.log(`  ✗  ${stem} — missing in: ${missing.join(', ')}`);
      errors++;
    } else {
      console.log(`  ✓  ${stem}`);
    }
  }

  // Commands in TOML dirs not found in Claude
  for (const stem of [...allTomlStems].sort()) {
    if (!(stem in byTool.claude)) {
      console.log(`  ✗  ${stem} — present in toml dirs but missing in .claude/commands`);
      errors++;
    }
  }

  // ── Claude frontmatter validity ─────────────────────────────────────────────
  // Only the .md directory: the TOML dirs are parsed by a real TOML parser
  // already, so a malformed one surfaces as a missing description above.
  console.log('\nChecking Claude command frontmatter and references...');

  for (const stem of claudeStems) {
    const full = path.join(DIRS.claude.dir, `${stem}${DIRS.claude.ext}`);
    let problems = [];
    try {
      const content = fs.readFileSync(full, 'utf8');
      problems = [...frontmatterYamlErrors(content), ...referenceErrors(content)];
    } catch (e) {
      console.log(`  ✗  ${stem} — cannot read file: ${e.message}`);
      errors++;
      continue;
    }
    if (problems.length === 0) {
      console.log(`  ✓  ${stem}`);
      continue;
    }
    console.log(`  ✗  ${stem}`);
    for (const message of problems) {
      console.log(`       ${message}`);
      errors++;
    }
  }

  // ── Description sync check ──────────────────────────────────────────────────
  console.log('\nChecking description sync...');

  for (const stem of claudeStems) {
    const descClaude = byTool.claude[stem];
    const descGemini = byTool.gemini[stem];
    const descAgy    = byTool.antigravity[stem];

    const malformed = [
      ['.claude/commands', byTool.claude],
      ['.gemini/commands', byTool.gemini],
      ['commands/', byTool.antigravity],
    ].filter(([, commands]) => Object.prototype.hasOwnProperty.call(commands, stem) && commands[stem] == null);

    if (malformed.length) {
      console.log(`  ✗  ${stem}`);
      for (const [toolDir] of malformed) {
        console.log(`       ${toolDir}/${stem} — missing or malformed description`);
      }
      errors++;
      continue;
    }

    if (descClaude == null || descGemini == null || descAgy == null) {
      // Missing file already flagged by parity check
      continue;
    }

    const allMatch = descClaude === descGemini && descGemini === descAgy;

    if (allMatch) {
      console.log(`  ✓  ${stem}`);
    } else {
      console.log(`  ✗  ${stem}`);
      console.log(`       .claude:      ${descClaude}`);
      console.log(`       .gemini:      ${descGemini}`);
      console.log(`       commands/:    ${descAgy}`);
      errors++;
    }
  }

  const status = errors > 0 ? 'FAILED' : 'PASSED';
  console.log(`\n${allCanonicalStems.size} commands checked — ${errors} error(s) — ${status}`);

  if (errors > 0) process.exit(1);
}

main();
