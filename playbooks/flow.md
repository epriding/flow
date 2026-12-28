---
extends: feature, multi-phase-plan, opening-a-pr, shipping
when: Starting a new project, a big feature or a multi-phase plan, including one that goes to figure-it-out, or cleaning up after work has shipped.
---

# Flow

Substantial work is a new project, a big feature or a multi-phase plan. A small fix skips the approval gate and the quality rules. So does work the owner already approved: never ask twice, including for each PR of an approved plan or for a delegate working on it.

## Changes

- **Before** "`architect` for the shape." pass the approval gate.
- **Before** "Settle open questions by prototype before you write" pass the approval gate.
- **Before** "Delegate code-writing to a subagent" check the quality rules.
- **After** "Opening a PR does not start a babysit." If someone else will merge, name the work's temporary files in your reply, so they can be cleaned up later.
- **After** "Stop at the ceiling." apply the cleanup rule to the work that landed.

With **figure-it-out**, pass the approval gate and check the quality rules before its Phase B, and apply the cleanup rule after its Phase E once the work has shipped.

## Approval gate

1. If the ask is unclear, clarify it with `flow:interview-me`.
2. Write the one-page spec with `flow:humani-md`.
3. Stop, and end your turn. Go on only when the owner approves. Then build from that page.

## Quality rules

If the project has no `CONSTRAINTS.md` or other written quality rules, run `flow:constraint-driven-development` before anything is built.

## Cleanup rule

Once the work has shipped and been verified, move any lasting decision somewhere permanent. Then delete the temporary files made for this work: its spec, plans and to-do lists. If they were committed, delete them in a small follow-up change.

Keep the README, short agent instructions, the feature map and decisions the code can't explain. Ask before deleting anything older or made for other work.
