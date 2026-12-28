# Upstream sources

Original license notices are in `licenses/`.

| Source | Repository | Revision |
| --- | --- | --- |
| agent-skills | https://github.com/addyosmani/agent-skills.git | `301b02b12bff98e4688e6984af6556802322bbde` (imported 2026-11-09) |
| skills | https://github.com/mattpocock/skills.git | `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` (imported 2026-11-09) |
| icm-architect | https://github.com/RinDig/icm-architect.git | `8bc2f5610d3843b3ffa31a142effe6b6337fef3c` (imported 2026-11-24) |
| emilkowalski/skills | https://github.com/emilkowalski/skills.git | `8191efe18fc813cc77854c0b7dc10960d18130fa` (imported 2026-12-10) |

agent-skills (Addy Osmani, MIT) supplies `constraint-driven-development`, `frontend-ui-engineering`, `interview-me`, `security-and-hardening`, `shipping-and-launch` and `spec-driven-development`, both agents, the four commands, the shared references, the docs in `docs/`, and the validators and eval runner. Flow 0.5.0 removed the rest of that pack. Flow's changes to what remains:

- `spec-driven-development` is the exception rather than the default. It adds exact rules below the approved one-page spec, in the same file, and leaves planning to p-stack.
- `constraint-driven-development` proposes folder boundaries by default when a project has more than one source folder, and asks for errors that name the fix. Its dependency-cruiser command is corrected.
- `interview-me` goes straight on to the next step when the workflow that called it has already named one.
- `/ship` runs the security auditor beside p-stack's review.

Matt Pocock (MIT) supplies `wizard`, including its template and UI metadata.

icm-architect (Jake Van Clief, MIT) supplies `icm-architect` with its references, templates, and standard-library Python scripts. Flow adds a "Use when" trigger and the Overview, When to Use, Common Rationalizations, Red Flags, and Verification sections, renames `CONTEXT.md` and `stage-CONTEXT.md` templates to `root-context.md` and `stage-context.md` for the naming lint, and converts one backticked reference path to a link.

emilkowalski/skills (Emil Kowalski, MIT) supplies `apple-design`. Only that skill is imported. Flow adds `license: MIT` and the Overview, When to Use, Common Rationalizations, Red Flags, and Verification sections, and points its cross-reference on animation performance at `references/performance-checklist.md`.

`humani-md`, `short-and-simple`, the playbook and the setup script are original to Flow.

## p-stack

p-stack is not part of this repository. `scripts/setup.sh` installs it, unmodified, from Michael Denyer's port at https://github.com/michael-denyer/pstack-claude. Flow was last checked against v1.0.3 (`7a08148e166b5a0f1596f831bfb7aa66234489c5`).

`playbooks/flow.md` quotes a few words of p-stack's own steps to mark where each rule applies. If p-stack rewrites one of those steps, its `check-playbooks.mjs` reports the quote that no longer matches. The setup script runs that check every time.
