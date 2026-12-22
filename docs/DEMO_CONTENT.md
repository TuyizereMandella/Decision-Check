# Demo content

Paste these into the demo site. Each Confluence page needs the label `decision` (type `l` on the page, or use the label icon at the bottom).
Put them all in one space, for example **Engineering Decisions**. Create one extra page without the label (last section) to show it is ignored.

Ticket keys below assume a project with key `DEMO`. If yours differs, use your keys in the test steps.

## Confluence pages (label: `decision`)

### ADR-001 Database: PostgreSQL for all services
**Status:** Accepted, 14 March 2026. **Owner:** Platform team.

**Context.** We ran PostgreSQL, MongoDB and MySQL across services. On-call had to know three backup and failover setups.

**Decision.** Every service stores its data in PostgreSQL. Do not create new MongoDB or MySQL databases. Document-shaped data goes in PostgreSQL JSONB columns.

**Consequences.** One backup process, one failover runbook. Existing MongoDB collections move to PostgreSQL by end of Q3.

### ADR-002 Session tokens live in httpOnly cookies
**Status:** Accepted, 2 April 2026. **Owner:** Security.

**Context.** A penetration test showed that any cross-site scripting bug could read tokens kept in browser storage.

**Decision.** Session tokens are stored only in secure, httpOnly, SameSite=Lax cookies. Never store a session token or refresh token in localStorage or sessionStorage. To keep people logged in across a refresh, rely on the cookie and the silent refresh endpoint.

**Consequences.** Front-end code never reads the token. Mobile web uses the same cookie flow.

### ADR-003 Public API versioning
**Status:** Accepted, 20 May 2026. **Owner:** API guild.

**Decision.** The public REST API is versioned in the URL path (`/v1/`, `/v2/`). A breaking change needs a new version. A deprecated version stays available for six months after the announcement.

**Consequences.** Customers get six months to migrate. Additive changes (new optional fields) ship without a new version.

### ADR-004 Feature flags
**Status:** Accepted, 3 June 2026. **Owner:** Platform team.

**Decision.** Feature flags live in the central config service, never hard-coded. Every flag has an owner and an expiry date. A flag is removed within 30 days of full rollout.

### ADR-005 Supported mobile versions
**Status:** Accepted, 1 July 2026. **Owner:** Mobile team.

**Decision.** The mobile app supports iOS 16 and later and Android 10 and later. We drop the oldest version each September.

### ADR-006 Dates and timezones
**Status:** Accepted, 18 August 2026. **Owner:** API guild.

**Decision.** All timestamps are stored in UTC. APIs send ISO 8601 timestamps with a timezone offset. The interface converts timestamps to the customer's local timezone for display.

### ADR-007 Card payments use hosted checkout
**Status:** Accepted, 9 September 2026. **Owner:** Payments.

**Decision.** Card numbers never touch our servers. All card payments go through the payment provider's hosted checkout page. We do not build our own card form.

**Consequences.** We stay out of the heaviest PCI scope.

### ADR-008 Email notifications
**Status:** Accepted, 30 October 2026. **Owner:** Growth.

**Decision.** Activity notifications are batched into one daily digest email by default. Customers can switch to instant emails in settings. Send at most one marketing email per week.

## Extra page (NO label)

### Brainstorm: storage ideas
Maybe we could try MongoDB or keep tokens in localStorage? Just ideas, nothing decided.

*(This page has no `decision` label, so Decision Check must ignore it, even though it mentions the same words as ticket DEMO-1.)*

## Jira tickets

| Key | Summary | Description | Expected panel | Expected agent verdict |
|---|---|---|---|---|
| DEMO-1 | Keep people logged in by saving the session token in localStorage | On mobile web, people are logged out on every refresh. Save the session token in localStorage when they sign in and read it back on page load so the session survives a refresh. | ADR-002 at the top | **Conflict** with ADR-002. Suggests cookie plus silent refresh. |
| DEMO-2 | Show order timestamps in the customer's local timezone | Order history shows raw UTC timestamps. Convert the stored UTC timestamps to the customer's local timezone in the interface. | ADR-006 at the top | **No conflict found**. ADR-006 asks for exactly this. |
| DEMO-3 | Fix the copyright year in the footer | The footer still says 2025. Make it show the current year. | "No related decision found among 8" | **No conflict found** (no related decision). |
| DEMO-4 | Make the API better | Customers complained. Improve it. | ADR-003 (shares only *api* and *customers*) | **Not enough information**. Asks what change is planned. |

Optional fifth ticket if there is time: **DEMO-5** "Create a MongoDB database for product reviews" ("Reviews are document-shaped data. Put them in MongoDB instead of PostgreSQL.") → **Conflict** with ADR-001.

## Rovo questions for the video

1. On DEMO-1, open Rovo, pick **Decision Check** and ask: *Does this ticket conflict with a past decision?*
2. When it answers **Conflict**, ask: *Yes, post the warning on the ticket.*
3. Reload DEMO-1 and show the comment with the clickable ADR-002 link.
4. Repeat the question on DEMO-2 and DEMO-4 to show the other two verdicts.
