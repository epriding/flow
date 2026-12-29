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
- **After** "Verify on the matching surface." apply the proof rule.
- **After** "Opening a PR does not start a babysit." If someone else will merge, name the work's temporary files in your reply, so they can be cleaned up later.
- **After** "Stop at the ceiling." apply the cleanup rule to the work that landed.

With **figure-it-out**, pass the approval gate and check the quality rules before its Phase B, apply the proof rule to its final reply, and apply the cleanup rule after its Phase E once the work has shipped.

## Approval gate

1. If the ask is unclear, clarify it with `flow:interview-me`.
2. Write the one-page spec with `flow:humani-md`.
3. Stop, and end your turn. Go on only when the owner approves. Then build from that page.

## Quality rules

If the project has no `CONSTRAINTS.md` or other written quality rules, run `flow:constraint-driven-development` before anything is built.

## Proof rule

The final reply shows proof from the finished version:

- For a visible change, a screenshot. For a flow or an animation, a video, or a screenshot of each step if you can't record.
- For anything else, the real command and its output.

Look at the proof before you send it. A delegate hands its proof back to the lead, who checks it. If there is none, the reply says "not verified" and why.

## Cleanup rule

Once the work has shipped and been verified, move any lasting decision somewhere permanent. Then delete the temporary files made for this work: its spec, plans, to-do lists and proof files. If they were committed, delete them in a small follow-up change.

Keep the README, short agent instructions, the feature map and decisions the code can't explain. Ask before deleting anything older or made for other work.
