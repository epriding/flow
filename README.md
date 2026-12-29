<img src="assets/icon.svg" width="64" height="64" alt="">

# Flow

Flow is a small add-on for [p-stack](https://github.com/michael-denyer/pstack-claude). P-stack plans, builds, reviews and ships the work. Flow adds 11 skills p-stack doesn't have, and a short playbook that tells p-stack when to use them. P-stack is installed separately and isn't changed.

## Set up a machine

You need [Claude Code](https://code.claude.com/docs), git and Node.js, on macOS or Linux. Clone Flow somewhere you'll keep it, because Claude Code loads it from that folder:

```bash
git clone https://github.com/epriding/flow.git ~/flow
~/flow/scripts/setup.sh
```

The script installs the latest p-stack, installs this copy of Flow, and puts the playbook at `~/.agents/playbooks/flow.md`. Then it checks that the playbook still fits p-stack. Restart Claude Code afterwards.

If the machine already has Flow, the script points it at this folder. To update later, run `git pull` in the folder and run the script again. Running it twice is safe. If you've edited the playbook, the script keeps your version and tells you.

The script covers Claude Code only. For Codex, this repository includes `.codex-plugin/plugin.json` and `.agents/plugins/marketplace.json`.

## How work runs

The [playbook](playbooks/flow.md) adds four rules to p-stack:

1. **Approve before building.** For a new project, a big feature or a multi-phase plan, the agent asks questions if the request is unclear, writes a one-page spec in plain English, and stops until you approve it. It then builds from that page. Small fixes and work you've already approved skip this. A [session-start hook](hooks/session-start.md) puts this rule in front of the agent every session, because agents don't reliably open the playbook.
2. **Quality rules first.** If a project has no quality rules, the agent sets them up with you before it builds.
3. **Show proof.** Before the agent says something is done, it shows you the finished version working: a screenshot or video for a visible change, or the real command and its output for anything else. If it couldn't check, it says so. This covers small fixes too, so the session-start hook states it as well.
4. **Clean up after.** Once the work has shipped and been checked, the agent moves lasting decisions somewhere permanent and deletes the temporary spec, plans and to-do lists.

## Skills

Run a skill by name, for example `/flow:interview-me`, or let the agent pick it.

| Skill | What it does |
| --- | --- |
| [interview-me](skills/interview-me/SKILL.md) | Asks one question at a time until it knows what you actually want. |
| [humani-md](skills/humani-md/SKILL.md) | Writes the one-page spec you approve and the agent builds from. |
| [spec-driven-development](skills/spec-driven-development/SKILL.md) | Adds exact rules below that page, for projects where one page isn't enough. |
| [constraint-driven-development](skills/constraint-driven-development/SKILL.md) | Sets a project's quality rules, including which folders may use which, and catches agents lowering them. |
| [security-and-hardening](skills/security-and-hardening/SKILL.md) | Finds and closes security holes. |
| [frontend-ui-engineering](skills/frontend-ui-engineering/SKILL.md) | Builds accessible, responsive interfaces. |
| [apple-design](skills/apple-design/SKILL.md) | Adds fluid, Apple-style motion and materials to web interfaces. |
| [shipping-and-launch](skills/shipping-and-launch/SKILL.md) | Prepares a launch: checks, staged rollout, monitoring and rollback. |
| [wizard](skills/wizard/SKILL.md) | Generates a script that walks you through steps only you can do. |
| [short-and-simple](skills/short-and-simple/SKILL.md) | Explains something briefly and in plain words. |
| [icm-architect](skills/icm-architect/SKILL.md) | Designs a folder structure that agents can work from. |

There are also four commands, `/flow:spec`, `/flow:constraints`, `/flow:ship` and `/flow:webperf`, and two [agents](docs/agents.md), `security-auditor` and `web-performance-auditor`.

## Validate

Run the checks with Node.js and Bash:

```bash
node scripts/validate-skills.js
node scripts/validate-versions.js
node scripts/validate-reference-links.js
node scripts/validate-commands.js
node scripts/validate-artifact-paths.js
node scripts/run-evals.js --min-rank1 95
node --test scripts/*-test.js scripts/lib/*-test.js
bash -n skills/wizard/template.sh
bash -n scripts/setup.sh
```

[UPSTREAM.md](UPSTREAM.md) records where the skills came from, and [licenses/](licenses/) keeps their notices. To change a skill, see [CONTRIBUTING.md](CONTRIBUTING.md).
