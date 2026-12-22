# Devpost submission draft

Check every claim below against the live site before you paste it. Remove anything that did not work on-site (AGENTS.md: never say something works unless it ran on the Atlassian site).

**Category:** Apps for Software Teams
**Bonus:** Best Agents (Rovo). Claim it only if the agent answered on-site.
**Links:** installation link, public YouTube video (under 5 minutes), this repository.
**Team:** add both teammates on Devpost.

---

## Tagline
Catch tickets that contradict your team's decisions before anyone writes code.

## Inspiration
Teams write down decisions in Confluence ("session tokens live in httpOnly cookies", "PostgreSQL for every service") and then forget them. Months later a ticket asks for the opposite, someone builds it, and the conflict only surfaces in code review or in production. The decision was recorded. Nobody looked.

## What it does
Decision Check puts the team's recorded decisions next to the work.

- **In the Jira ticket**, the Decision Check panel has one button. It finds Confluence pages labelled `decision`, ranks them by the words they share with the ticket, and lists the related ones with a link.
- **In Rovo**, the Decision Check agent reads the ticket and every decision and gives one verdict: **Conflict**, **No conflict found** or **Not enough information**. For a conflict it quotes the exact decision sentence, links the page and suggests a fix that respects the decision.
- **With your approval only**, the agent posts a warning comment on the ticket with a link to the decision, so the whole team sees it.

It never invents a decision: if no page supports a conflict, it says so.

## How we built it
- **Forge only.** No external server, database or paid AI API. All code runs on Atlassian.
- **Jira:** a `jira:issuePanel` in UI Kit, backed by a resolver that reads the ticket with `requestJira`.
- **Confluence:** a CQL search for pages labelled `decision`, then the page bodies through the v2 pages API with `requestConfluence`.
- **Rovo:** a `rovo:agent` with two Forge `action`s: `get-decisions` (read) and `post-warning` (create, which Rovo confirms with the user before running).
- **Permissions:** every call uses `asUser()`, so people see only the decisions they are allowed to read, and comments come from the person who approved them. Ticket and page text is treated as data, never as instructions.
- The panel's ranking is deterministic and instant. The judgement ("does this actually contradict it?") is left to the Rovo agent.

## Challenges we ran into
- Making the panel fast without AI: we use shared-word ranking with a stop-word list, and leave the reasoning to Rovo.
- Keeping the agent honest: the prompt forces one of three verdicts, a quote from a real page, and approval before writing.
- One restricted or deleted page used to break the whole check. Now it is skipped and the panel says how many were skipped.
- Turning API failures (no Confluence access, missing ticket, rate limits) into sentences a person can act on.

## Accomplishments that we're proud of
- A full loop across three Atlassian products: Jira ticket, Confluence decision, Rovo verdict, Jira comment.
- No data leaves Atlassian and nothing extra to host.

## What we learned
- Forge Rovo actions make an agent useful quickly: two small functions were enough.
- `asUser()` gives permission-aware results for free.

## What's next for Decision Check
- Check a ticket automatically when it is created, and flag conflicts before sprint planning.
- Suggest recording a new decision when a ticket decides something new.
- Use the Confluence decision template's status field to ignore superseded decisions.

---

## Video script (target 3 minutes, hard limit under 5)

| Time | Show | Say |
|---|---|---|
| 0:00 | Confluence space with ADR pages | "Teams record decisions here. Then they forget them." |
| 0:15 | Jira ticket DEMO-1 | "This ticket asks to store the session token in localStorage. Our security decision says never do that. Nobody noticed." |
| 0:30 | Click **Check decisions** | "One click: Decision Check finds the related decision, ADR-002, and shows why it matched." |
| 0:50 | Rovo, Decision Check agent, ask the question | "Now ask the Decision Check agent in Rovo." |
| 1:10 | Verdict: Conflict, quote, link, fix | "It answers Conflict, quotes the decision sentence, links the page and suggests a cookie-based fix." |
| 1:35 | "Yes, post the warning", confirm, reload ticket | "Only after I approve does it comment on the ticket, with the link, so the whole team sees it." |
| 2:00 | DEMO-2 then DEMO-4 | "A compatible ticket gets No conflict found. A vague ticket gets Not enough information. It never invents a decision." |
| 2:30 | manifest.yml | "Built only on Forge: a Jira issue panel, Confluence search, a Rovo agent with two actions, all as the user. No external server, no paid AI API." |
| 2:50 | Title card | "Decision Check. Remember what you decided." |
