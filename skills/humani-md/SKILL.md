---
name: humani-md
description: Writes a short plain-English spec, about one page, that a human can approve before any code exists and the agent then builds from. Use before substantial work such as a new project, a big feature or a multi-phase plan, or when a material change to an approved spec needs renewed approval. Small fixes are outside this workflow.
---

# Humani-md

## Overview

Write one page the human can read in two minutes, get it approved, then build from that same page. It is the only spec. There is no second technical document unless the project needs one (see step 5).

## When to Use

- Before a new project, a big feature or a multi-phase plan.
- When building shows that an approved spec has to change in a way the human would care about.
- When someone asks for a readable spec.

Skip it for small, self-contained fixes. Skip it when the human has already approved this work, whether in an earlier spec or in the conversation.

## Process

### 1. Find out enough to write

Read the request, the relevant code and any earlier approvals. If the ask is unclear, run [interview-me](../interview-me/SKILL.md) first. Reading and research can happen before approval. Building cannot.

### 2. Write one page

Save it as `SPEC.md` in the project root, or where the project already keeps its specs. If a file there belongs to other work, leave it alone and use a name such as `SPEC-billing.md`.

Aim for 300–500 words, and fewer for simple work. Use short paragraphs or a compact list, and cover:

- What problem are we solving, and for whom?
- What will change, and what is out of scope?
- What are the main tradeoffs, risks and unresolved decisions?
- What does done look like? Describe behavior someone could see.
- How will we check it? Name the checks, and don't imply they have passed.
- For work with several steps, what order do they happen in?

The agent builds from this page, so keep every exact limit, name or rule that changes the result. Leave out code, file lists and task lists. Explain any technical term the human needs for a decision.

Then apply `pstack:unslop` to the page, and check that no fact, limit or doubt was lost. If p-stack isn't installed, say so and do the same edit by hand.

### 3. Stop for approval

Show the page or link to it, point out the unresolved decisions, and ask the human to approve it or change it. **End your turn.** Don't write code, a plan or a task list while you wait. Silence isn't approval, and neither is permission to create the file.

### 4. Build from the same page

Once it is approved, build from it. Don't expand it into another document and don't ask for the same approval again. Approval covers this work only, not a deploy or any other outside action that needs its own permission.

Routine choices inside the approved direction are yours. If the scope, the visible behavior, a material risk or the meaning of done has to change, update the page, say what changed and why, and stop for approval again before continuing the affected work.

### 5. Add detail only when the project needs it

Some projects have many exact rules, such as pricing, permissions, a public API or a regulated process. If one page can't hold them, say so when you ask for approval and suggest [spec-driven-development](../spec-driven-development/SKILL.md). It adds the exact rules below the approved page, in the same file.

### 6. Retire it when the work is done

The spec is temporary. Keep it while the work or its review is open. Once the work has shipped and been checked, move any lasting decision somewhere permanent, such as the README or a decision record, then delete the page. Keep it if the human asked to, or if it holds rules the code can't explain. Only delete a spec written for this work. For older files, ask first.

## Common Rationalizations

| Rationalization | Response |
|---|---|
| The code will show what I meant | The human must be able to redirect the work before code exists. |
| A technical spec would be safer | A second document drifts from the first. Put the exact rule on the page. |
| The risks make the page too long | Cut implementation detail, not what the human needs to decide. |
| A different outcome is just an implementation choice | If the human would notice it, update the page and ask. |

## Red Flags

- Code, a plan or a task list exists before approval.
- A second document restates the spec.
- Reassuring wording hides a risk or an open decision.
- A small fix, or work already approved, is made to wait for approval.
- The spec is still there long after the work shipped.

## Verification

- [ ] There is one spec, about a page long, and it overwrote nobody else's file.
- [ ] It covers the problem, the scope, risks and open decisions, what done looks like, and how it will be checked.
- [ ] `pstack:unslop` was applied without changing facts or doubts.
- [ ] The turn ended after the page was shown, and approval came before any code.
- [ ] Material changes were approved again. Routine choices weren't.
