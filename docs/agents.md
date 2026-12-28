# Agents

An agent here is a specialist role: one perspective and one report format. Each one is a Markdown file in `agents/` that the host uses as a system prompt.

| Agent | Best for |
|---------|----------|
| [security-auditor](../agents/security-auditor.md) | Finding vulnerabilities, threat modeling, OWASP-style audits |
| [web-performance-auditor](../agents/web-performance-auditor.md) | Core Web Vitals, loading, rendering and network analysis |

P-stack covers general code review and testing, so Flow has no agents for those.

## How agents relate to skills and commands

| Layer | What it is | Example |
|-------|-----------|---------|
| **Skill** | A workflow with steps and exit criteria | `shipping-and-launch` |
| **Agent** | A role with a perspective and a report format | `security-auditor` |
| **Command** | A user-facing entry point | `/ship`, `/webperf` |

The user or a command starts an agent. Agents don't start each other.

- **One perspective on one thing:** start the agent directly, for example "Are there security issues in `auth.ts`?"
- **A repeatable audit:** `/webperf` wraps `web-performance-auditor`.
- **Several independent views at once:** `/ship` runs `security-auditor` and p-stack's review in parallel, and the main session merges the two reports into one decision.

On Claude Code, use the plugin's namespace: `subagent_type: flow:security-auditor`. Plugin agents there ignore `hooks`, `mcpServers` and `permissionMode` in their frontmatter.

## Adding an agent

1. Check that p-stack doesn't already cover the role.
2. Create `agents/<role>.md` with `name` and `description` frontmatter. The name must match the file.
3. Define the role, scope, report format and rules. One role per file.
4. End with a `## Composition` section: invoke directly when, invoke via, and do not invoke from another agent.
5. Add it to the table above.
