# Status (22 December 2026)

## Where we are
Registered, linted, deployed (`development` v2.0.0), and installed on Jira and Confluence at `willaaa269.atlassian.net`. **Panel and Rovo agent not yet verified on-site.** Error-handling changes deployed to `development` v2.2.0 on 22 Dec (lint clean); **not yet checked on-site**.

## Next, in order (A = build, B = content)
- [x] A: forge create, copy code, deploy, install on Jira and Confluence
- [x] A: `forge lint` + `forge deploy` the 22 Dec error-handling change (development v2.2.0, Jira + Confluence installs up to date)
- [ ] A: reload a ticket and check the panel on-site
- [ ] A: confirm the Rovo agent answers
- [ ] B: 6-8 decision pages and 4 tickets (conflict, compatible, unrelated, vague). Text ready in docs/DEMO_CONTENT.md; create them on the site
- [ ] A: test all 4 tickets and fix failures
- [ ] A: deploy to production, create installation link, put it in README.md, B tests it
- [ ] B: record and upload video
- [ ] Both: fill in Devpost from docs/SUBMISSION.md (remove any claim not seen on-site) and submit

## If time runs short
Drop the comment action first. If Rovo will not work, ship the panel alone and do not claim the agent bonus.

## Update log
| When | Who | What changed |
|---|---|---|
| 22 Dec | Claude | Starter code and docs |
| 22 Dec | Antigravity | Fixed UI Kit LoadingButton & duplicate manifest function keys; deployed and installed on Jira + Confluence (`willaaa269.atlassian.net`) |
| 22 Dec | Claude | Clear error messages in panel and agent actions, skip unreadable pages, clickable link in comment; README, DEMO_CONTENT, SUBMISSION drafts (not yet deployed) |
| 22 Dec | Honnete + Claude | Linted and deployed error-handling change to development v2.2.0; installs up to date |
