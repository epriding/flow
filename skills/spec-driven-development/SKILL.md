---
name: spec-driven-development
description: Adds a detailed technical specification to an approved one-page spec, for projects with many exact rules. Use when one page cannot hold the rules that must be exactly right, such as billing, permissions, a public API or a regulated process. Use when drafting a PRD or requirements document with objectives and boundaries. Use when a single requirement spans several independently testable capabilities and needs decomposing into a capability map of modules before specifying.
---

# Spec-Driven Development

## Overview

Write down the exact rules before writing any code. This is the exception, not the default: [humani-md](../humani-md/SKILL.md) covers ordinary work with one approved page. Use this skill when guessing a rule would be expensive and one page can't hold them all.

## When to Use

- The project has many exact rules: prices, permissions, state changes, data formats, legal or contract terms
- Several people or systems must agree on the same details, as with a public API
- One request bundles several independently testable capabilities
- The human asks for a detailed spec or a PRD

**When NOT to use:** Small fixes, and any work the one-page spec already describes well enough to build. More detail than the project needs is a cost: someone has to read it and keep it true.

## The Gated Workflow

```
ONE PAGE ──→ SCOPE CHECK ──→ EXACT RULES ──→ BUILD
    │             │               │
    ▼             ▼               ▼
  Human         Human           Human
 approves     approves map     approves
```

Do not advance until the current step is approved. Skip a gate the human has already passed.

### Start from the approved page

If this work has no approved one-page spec, write it with [humani-md](../humani-md/SKILL.md) and wait for approval. The exact rules go in the **same file, below that page**. Don't start a second document: the page stays readable on its own, and there is only one place to update.

### Scope check

Most requests describe one capability. If this one does, go straight to the exact rules.

**Detection.** Decompose before specifying when a single requirement bundles several independently testable capabilities:

- The requirement names distinct capabilities with their own consumers or data (e.g. identity, billing, notifications, reporting)
- Acceptance criteria cluster into groups that could ship and be verified separately
- One capability could be cut or replaced without rewriting the others' requirements

**Propose a capability map before writing any spec.** Small and reviewable — a module table plus a build order, not a project plan:

```markdown
# Capability Map: [Initiative Name]

| Module id | Responsibility | Depends on |
|---|---|---|
| identity | Accounts, sessions, SSO | — |
| billing | Plans, invoices, payments | identity |
| notifications | Email and webhook fan-out | identity |
| reporting | Usage dashboards | billing, notifications |

Build order: identity → billing, notifications → reporting
```

- **Stable module ids.** Kebab-case, chosen once, never renamed mid-initiative. Specs and plans select work by these ids instead of guessing which spec is active.
- **Dependency direction, no cycles.** Arrows point one way. If two modules each need the other, they are one module.
- **Interfaces live at the boundary.** The map records that `billing` depends on `identity`; the contract between them belongs in the provider module's spec (`pstack:architect` can design it).

**The map is gated like every step.** The human reviews module boundaries, dependency direction, and build order before any module spec is written. Getting the map wrong is expensive; reviewing ten lines is not.

**Then work module by module.** Write the exact rules and build for each module in dependency order. Put the map in the one-page spec, so one approval can cover both. Each module gets its own spec beside it, scoped to that module's objective, boundaries, and success criteria, and named by module id (`SPEC-identity.md`, `SPEC-billing.md`) — the map, not filename guessing, is the index of what exists.

### Write the exact rules

Ask the human clarifying questions until requirements are concrete.

**Surface assumptions immediately.** Before writing any rules, list what you're assuming:

```
ASSUMPTIONS I'M MAKING:
1. This is a web application (not native mobile)
2. Authentication uses session-based cookies (not JWT)
3. The database is PostgreSQL (based on existing Prisma schema)
4. We're targeting modern browsers only (no IE11)
→ Correct me now or I'll proceed with these.
```

Don't silently fill in ambiguous requirements. The spec's entire purpose is to surface misunderstandings *before* code gets written — assumptions are the most dangerous form of misunderstanding.

**Cover these six core areas.** The approved page already states the objective, so refine it there and add the rest below it:

1. **Objective** — What are we building and why? Who is the user? What does success look like?

2. **Commands** — Full executable commands with flags, not just tool names.
   ```
   Build: npm run build
   Test: npm test -- --coverage
   Lint: npm run lint -- --fix
   Dev: npm run dev
   ```

3. **Project Structure** — Where source code lives, where tests go, where docs belong.
   ```
   src/           → Application source code
   src/components → React components
   src/lib        → Shared utilities
   tests/         → Unit and integration tests
   e2e/           → End-to-end tests
   docs/          → Documentation
   ```

4. **Code Style** — One real code snippet showing your style beats three paragraphs describing it. Include naming conventions, formatting rules, and examples of good output.

5. **Testing Strategy** — What framework, where tests live, coverage expectations, which test levels for which concerns.

6. **Boundaries** — Three-tier system:
   - **Always do:** Run tests before commits, follow naming conventions, validate inputs
   - **Ask first:** Database schema changes, adding dependencies, changing CI config
   - **Never do:** Commit secrets, edit vendor directories, remove failing tests without approval

**Spec template:**

```markdown
# [Project/Feature Name]

[The approved one-page spec, unchanged unless the human approves a change]

---

# Exact rules

## Behavior
[Every rule that must be exactly right, with one example each]

## Tech Stack
[Framework, language, key dependencies with versions]

## Commands
[Build, test, lint, dev — full commands]

## Project Structure
[Directory layout with descriptions]

## Code Style
[Example snippet + key conventions]

## Testing Strategy
[Framework, test locations, coverage requirements, test levels]

## Boundaries
- Always: [...]
- Ask first: [...]
- Never: [...]

## Success Criteria
[How we'll know this is done — specific, testable conditions]

## Open Questions
[Anything unresolved that needs human input]
```

**External spec tools:** This workflow is format-agnostic. If the project
already uses OpenSpec or another specification system, keep that system's
artifact format and storage conventions instead of creating a duplicate
`SPEC.md`. This skill owns the clarification, content, and approval gates; the
external tool owns how the approved spec is represented.

**Reframe instructions as success criteria.** When receiving vague requirements, translate them into concrete conditions:

```
REQUIREMENT: "Make the dashboard faster"

REFRAMED SUCCESS CRITERIA:
- Dashboard LCP < 2.5s on 4G connection
- Initial data load completes in < 500ms
- No layout shift during load (CLS < 0.1)
→ Are these the right targets?
```

This lets you loop, retry, and problem-solve toward a clear goal rather than guessing what "faster" means.

**Stop after writing the spec (CRITICAL).** Once the spec is saved:

1. Summarize it and list any Open Questions.
2. Ask the human to approve it or request changes.
3. **STOP YOUR TURN IMMEDIATELY.** Do not plan or write code in this turn. Building starts only after the human approves the spec in a later turn.

### Build

Build from the approved file with `pstack:poteto-mode`. Its Feature playbook covers one change, and its Multi-phase plan playbook orders work that needs several. Point each worker at the section it needs rather than the whole spec, and don't ask for the same approval again.

## Keeping the Spec Alive

While the work is open, the spec is a living document:

- **Update when decisions change** — If you discover the data model needs to change, update the spec first, then implement.
- **Update when scope changes** — Added or cut features belong in the spec, and need approval again.
- **Commit the spec** — It belongs in version control beside the code while people build and review from it.
- **Reference the spec in PRs** — Link back to the spec section that each PR implements.

Once the work has shipped and been checked, [humani-md](../humani-md/SKILL.md) says how to retire it. Rules the code and tests can't explain move to permanent docs first.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "This is simple, I don't need a spec" | You probably don't need this one. Use the one-page spec from `humani-md`. |
| "I'll write the rules after I code it" | That's documentation, not specification. The value is in settling the rules *before* code. |
| "I'll put the details in a separate document" | Two documents drift apart. Add the rules below the approved page. |
| "Requirements will change anyway" | That's why the spec is a living document. An outdated spec is still better than no spec. |
| "The user knows what they want" | Even clear requests have implicit assumptions. The spec surfaces those assumptions. |
| "It's one big feature; splitting it is overhead" | If acceptance criteria cluster into independently testable groups, a monolithic spec forces every downstream task to reason over the whole contract. A ten-line capability map is the cheap alternative. |
| "I'll decompose during planning" | Planning slices work within a spec. By then the oversized artifact already exists — module boundaries and dependency direction must be decided before the spec is written, not after. |

## Red Flags

- Reaching for this skill when the one-page spec would do
- A second document that repeats or contradicts the approved page
- Starting to write code without any written requirements
- Implementing features not mentioned in the spec
- Writing the spec and starting the plan or code in the same turn
- One spec whose requirements span several independently testable capabilities
- Module boundaries or build order decided implicitly during implementation because no capability map was approved up front

## Verification

Before building, confirm:

- [ ] The project has enough exact rules to need this
- [ ] The approved one-page spec still sits at the top of the same file
- [ ] The spec covers all six core areas
- [ ] The human has reviewed and approved the spec
- [ ] The turn ended after saving the spec; approval came in a later turn
- [ ] Success criteria are specific and testable
- [ ] Boundaries (Always/Ask First/Never) are defined
- [ ] If the request bundles several independently testable capabilities, a capability map (module ids, dependency direction, build order) was approved before any module spec was written
- [ ] Every module spec traces to a module id in the approved map
