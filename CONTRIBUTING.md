# Contributing to Flow

Flow holds only what p-stack lacks. Before adding anything, check that [p-stack](https://github.com/michael-denyer/pstack-claude) doesn't already cover it, and never copy a p-stack skill in here: copies drift. Point to it as `pstack:<name>` instead.

## Changing a skill

- Keep the change focused, and keep the skill's structure and tone.
- Search the [rejected changes](evals/skill-impact.md) first. If evals reject a change, add a row there.
- If the expected behavior changes, update `evals/cases/<skill-name>.json` too.

## Adding a skill

1. Read [docs/skill-anatomy.md](docs/skill-anatomy.md). It covers the frontmatter, the sections and where supporting files go.
2. Create `skills/<name>/SKILL.md` with a lowercase, hyphenated name. The description says what the skill does, then "Use when ...".
3. Add `evals/cases/<name>.json` with at least 3 positive prompts, 2 negative prompts and 1 behavioral eval. See [evals/README.md](evals/README.md).
4. Add the skill to the table in the [README](README.md).
5. If the skill comes from someone else, record the source in [UPSTREAM.md](UPSTREAM.md) and keep its license notice in `licenses/`.

## Changing a command

Each command exists three times: `.claude/commands/`, `.gemini/commands/` and `commands/`. Change all three. Claude Code commands call skills as `flow:<name>`.

## Changing the playbook

Quote the exact words of the p-stack step each change attaches to, then run `scripts/setup.sh` with `HOME` and `CLAUDE_CONFIG_DIR` set to a temporary folder. It finishes with p-stack's own check.

## Before you commit

Run the commands under Validate in the [README](README.md#validate). For a release, raise the version in all five manifests; `validate-versions.js` checks that they match.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
