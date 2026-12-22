# Blueprint

## Problem
Teams build tickets that contradict decisions already recorded in Confluence.

## Product
Decision Check warns before the work starts. Category: Apps for Software Teams.
Bonus: Best Agents (Rovo).

## Flow
1. User opens a Jira ticket and clicks **Check decisions**.
2. The panel lists Confluence pages labelled `decision` that share at least two words with the ticket.
3. In Rovo, the user asks the agent about the ticket. It answers Conflict, No conflict found or Not enough information.
4. With the user's approval, the agent comments on the ticket.

## Code
```
decision-check/
  manifest.yml            modules, scopes, agent prompt
  src/index.js            panel resolver, Jira and Confluence reads, two agent actions
  src/frontend/index.jsx  issue panel (UI Kit)
  AGENTS.md  PROMPT.md  README.md (setup)
  docs/BLUEPRINT.md  docs/STATUS.md
```
| Function | Job |
|---|---|
| `check` | reads the ticket and up to 25 decision pages, ranks by shared words |
| `handler` | serves the panel |
| `getDecisions` | gives the agent the ticket and decisions |
| `postWarning` | adds the approved comment |

## Out of scope
Dashboard, settings, Slack, MCP, Marketplace listing.

## Submission needs
- [ ] Installation link plus test steps for judges (include the sample page and ticket)
- [ ] Public YouTube video under 5 minutes
- [ ] Written explanation of how it uses Forge, Jira, Confluence and Rovo
- [ ] Category and bonus selected, both teammates added on Devpost

## Judging (20% each)
Technology, design, impact, innovation, presentation.
