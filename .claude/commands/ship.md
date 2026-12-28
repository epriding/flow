---
description: Run the pre-launch checklist with a parallel security audit and code review, then give a go/no-go decision
disable-model-invocation: true
---

Invoke the flow:shipping-and-launch skill.

`/ship` checks a change that is about to reach production and ends in one go/no-go decision with a rollback plan. Two reviewers who didn't write the change look at it separately, and you merge what they find.

## Phase A — Two reviews in parallel

Start both with the Agent tool **in a single assistant turn, so they run in parallel**:

1. **Security audit** — `subagent_type: "flow:security-auditor"`. Vulnerabilities and threat model for the change: OWASP Top 10, secrets, authentication and authorization, dependency CVEs.
2. **Code review** — a general-purpose subagent told to run `pstack:thermo-nuclear-review`. Bugs, breaking changes, and behavior the tests don't cover, on the staged changes or recent commits.

If p-stack isn't installed, say so in the decision and give the second reviewer the same brief without the skill. If subagents aren't available, do both passes yourself, one after the other, and say that no independent reviewer ran.

For a web application, suggest `/webperf` as a separate step. It isn't part of this run.

## Phase B — Check the rest and merge

Do this yourself once both reports are back:

1. **Code quality** — Take the serious findings from the code review, plus any failing tests, lint or build output. Merge duplicates.
2. **Security** — Critical and High findings from the audit are launch blockers.
3. **Performance** — Check against the project's limits, and Core Web Vitals if it has a web page.
4. **Accessibility** — Keyboard use, screen reader support, contrast. Neither reviewer covers this.
5. **Infrastructure** — Environment variables, migrations, monitoring, feature flags.
6. **Documentation** — README, decision records, changelog.

## Phase C — Decision and rollback

Produce a single output:

```markdown
## Ship Decision: GO | NO-GO

### Blockers (must fix before ship)
- [Source: finding + file:line]

### Recommended fixes (should fix before ship)
- [Source: finding + file:line]

### Acknowledged risks (shipping anyway)
- [Risk + mitigation]

### Rollback plan
- Trigger conditions: [what signals would prompt rollback]
- Rollback procedure: [exact steps]
- Recovery time objective: [target]

### Reviewer reports (full)
- [security audit]
- [code review]
```

## Rules

1. The two reviewers run in parallel and don't call each other. You merge their reports.
2. The rollback plan is mandatory before any GO decision.
3. If either reviewer reports a Critical finding, the default verdict is NO-GO unless the user explicitly accepts the risk.
4. **Skip Phase A only if all of these are true:** the change touches 2 files or fewer, the diff is under 50 lines, and it does not touch auth, payments, data access, or config/env.
