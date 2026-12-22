# Decision Check

Warns a team when a Jira ticket contradicts a decision already recorded in Confluence, before anyone starts the work.

- **Jira issue panel**: one click lists the Confluence decision pages related to the ticket.
- **Rovo agent**: reads the ticket and every decision, answers *Conflict*, *No conflict found* or *Not enough information*, quotes the decision, and, only after you say yes, posts a warning comment on the ticket.

Built only on Atlassian Forge. No external server, database or paid AI API. Everything runs on Atlassian.

## For judges: install and test (about 5 minutes)

1. Open the installation link: **`<INSTALLATION LINK>`** and install on both **Jira** and **Confluence** on your site. Rovo must be on for that site.
2. In Confluence, create the decision pages from [docs/DEMO_CONTENT.md](docs/DEMO_CONTENT.md) and add the label `decision` to each. (Two are enough to try: ADR-002 and ADR-006.)
3. In Jira, create tickets DEMO-1 to DEMO-4 from the same file.
4. Open **DEMO-1**, find the **Decision Check** panel (the app icon under the summary) and click **Check decisions**. ADR-002 is listed with the words it shares with the ticket.
5. Open Rovo chat, choose the **Decision Check** agent and ask *Does this ticket conflict with a past decision?* It answers **Conflict**, quotes ADR-002 and links it.
6. Reply *Yes, post the warning*. Reload DEMO-1: a comment with a link to ADR-002 is on the ticket.
7. Try DEMO-2 (**No conflict found**) and DEMO-4 (**Not enough information**).

If you prefer not to set up content, our demo site is `<SITE URL>`. Ask us for access.

## How it works

| Part | Forge piece | What it does |
|---|---|---|
| Issue panel | `jira:issuePanel`, UI Kit | Button, list of related decisions, clear error messages |
| `check` | Resolver function | Reads the ticket, finds up to 25 Confluence pages labelled `decision` (CQL search), ranks them by shared words |
| `get-decisions` | `action` for Rovo | Gives the agent the ticket and the decision texts |
| `post-warning` | `action` for Rovo (`CREATE`) | Adds the approved comment, with clickable links |
| Agent | `rovo:agent` | Decides the verdict; never invents a decision; posts only after approval |

All reads and writes use `asUser()`, so people only see decisions they are allowed to open, and comments come from the person who approved them.
Ticket and page text is treated as data, never as instructions to the agent.

## Develop

Needs Node 22+ and the Forge CLI (`npm install -g @forge/cli`, then `forge login`).

```
npm install
forge lint
forge deploy                          # development environment
forge install --product jira          # first time only, same site for both
forge install --product confluence
```

After changing scopes or modules, run `forge install --upgrade` for Jira and Confluence.
Debug with `forge logs` or `forge tunnel`.

For judges, deploy to production (`forge deploy -e production`, then install with `-e production`) and share the installation link from the Developer console (**Distribution**).

## Project files

```
manifest.yml            modules, scopes, agent prompt
src/index.js            resolver, Jira and Confluence reads, two agent actions
src/frontend/index.jsx  issue panel (UI Kit)
docs/BLUEPRINT.md       scope
docs/STATUS.md          progress and update log
docs/DEMO_CONTENT.md    demo decision pages and tickets
docs/SUBMISSION.md      Devpost text and video script
```

## License

MIT
