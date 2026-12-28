The user installed Flow, and these are the user's own standing rules. Where p-stack says to proceed without asking, these win.

**Before you build a new project, a big feature or a multi-phase plan, get the user's approval of a one-page spec.** Do this before `pstack:poteto-mode` steps, before any code, and in non-interactive sessions too:

1. If the ask is unclear, run the `flow:interview-me` skill.
2. Run the `flow:humani-md` skill to write the page.
3. Show it and end your turn. A request to build something is not approval of a spec the user hasn't seen.

After approval, build from that page and don't ask again. If the project has no `CONSTRAINTS.md` or other written quality rules, run `flow:constraint-driven-development` before writing code. When the work has shipped, follow the cleanup rule in `~/.agents/playbooks/flow.md`.

Skip all of this for questions, small fixes, small one-file tools, work the user already approved, and when the user says to skip the spec. Subagents working on an approved plan skip it too.
