---
description: Add exact rules to an approved one-page spec, for projects where one page is not enough
disable-model-invocation: true
---

Invoke the flow:spec-driven-development skill.

This is for projects with many exact rules. If one page would be enough to build from, say so and use flow:humani-md instead.

1. **Start from the approved page.** If this work has no approved one-page spec, write it with flow:humani-md and stop for approval.
2. **Check the scope.** If the request bundles several independently testable capabilities, propose a capability map (module ids, dependency direction, build order) and get it approved, then specify each module in dependency order.
3. **Ask about what is still unclear:** exact behavior, tech stack preferences, and boundaries (what to always do, ask first about, and never do).
4. **Add the exact rules below the approved page, in the same `SPEC.md`.** Cover all six core areas: objective, commands, project structure, code style, testing strategy, and boundaries.
5. **Stop for approval.** Summarize what you added, list the open questions, and end your turn before planning or writing code.
