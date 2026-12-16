# Master build prompt — Go With Goad Command Center

Build a static command board David Goad can open on a phone and a laptop and show someone. No build step. The site lives in `docs/` and is served as GitHub Pages from that folder. Entry file: `docs/index.html`.

The link is public. Every person, email, deal, dollar, and follower count is demo data in `docs/data.json`, with `"demo": true`. Social handles are the real public accounts. Do not add real client names, street addresses, phone numbers, or real inboxes. Do not add an agent whose name or id is Tester. The board drops such an agent if one appears in the file.

## Brand

Re-skin the Jarvis HUD in Go With Goad colors. Pull them from https://offmarketmindset.com (see `01-brand-kit.md`). Do not copy the Real Estate One logo or any third-party mark. The core is his own Go With Goad seal from that site. The site itself is light paper. This board is the dark derivative: near-black green field, bright green glow.

Voice: plain, local, "the friend who happens to know real estate." Funnel line: "Show up · Say it plain · Close." Core status: "Online · Numbers out loud." Dates and countdowns use `America/Detroit`. Do not hard-code a greeting date.

## Views

Left rail from 1100px. Bottom tab bar below that, seven tabs, safe-area padding. Hash routes:

| Hash | View |
| --- | --- |
| `#command` | HUD home |
| `#inbox` | Approvals and email |
| `#clients` | Buyer and seller board |
| `#social` | Follower tracker |
| `#projects` | Projects and this week's content |
| `#money` | Ledger snapshot |
| `#team` | The nineteen agents and Assigned by David |

Command, top to bottom: Jarvis brief (exactly three bullets; one line on a laptop), a Today strip (calendar, showings, deadlines), an alerts feed (stuck agents, overdue work, new leads from Radar), then the three-column HUD (Needs You, orbit, projects), then a one-line scoreboard. On a phone the columns stack. The orbit is a smaller seal with the agents in a horizontal scroller, not one department at a time.

## Open, read, decide

Every approval, project, email, client, post, deliverable, agent, and money line opens a detail. Desktop (760px and up): a right-hand drawer. Phone: a full-screen sheet. The detail shows the full text, listed attachments, context, and who sent it. Close it, then Approve or Deny. Deny asks for an optional reason. The card shows Approved or Denied afterward, with Undo. Checklist ticks and client to-dos work the same way. A toast says the choice was saved on this device.

Email detail shows the full note and an AI-suggested reply. Actions: Approve and send, Edit, Assign to agent (default Triage). Approve and send does not send mail. The toast says nothing was emailed. Edit saves the draft text on the device.

## Assign tasks

A command bar in the header, and `Ctrl K` / `⌘K`, opens a Jarvis prompt with a mic-style field. Assign task inside any detail opens the same prompt with the agent and a starting line filled in. David picks an agent from the dropdown or types `@Echo`, writes the instruction, and can set a due date and a priority (low, normal, high). Send puts the task on that agent's list and in Assigned by David.

Save the task in `localStorage` and append it to the outbox. Copy JSON exports `{ exportedAt, note, outbox }`. The task shape is in `02-data-schema.md`. Optional hook: `window.GWG_WRITEBACK(entry)` with `{ id, kind, at, payload }`. If the hook throws, the toast still says the choice is saved on the device.

## Panels

Social: Instagram `david_goad_mirealtor`, Facebook `David Goad, Realtor`, TikTok `davidgoadmirealtor`, YouTube `david_goad_mi_realtor`, X `@dgoad16`. Each card shows followers, 7-day and 30-day growth, a 30-day trend, and top posts this week. Numbers are demo. The scoreboard follower total is the sum of the latest history points, so it cannot drift from the social view.

Clients: a board split into buyers and sellers. Stages, in order: Lead, Consult, Active search or Listing prep, Showing or Live, Offer, Under contract, Inspection, Appraisal, Clear to close, Closed. A card shows the stage, the next key date, and David's open to-dos. The detail has a timeline, a documents checklist, and to-dos, and can assign work to Closer, Loop, or Keeper. Fake names only.

Also on the board:

- Today strip for events, showings, and deadlines.
- Transaction countdown for inspection, appraisal, financing, and closing.
- Money: pending commission pipeline, month-to-date income, expenses, and net. Ledger owns this snapshot.
- Content calendar for this week's posts and videos (Echo, Amp, Reel).
- Alerts for stuck agents, overdue tasks, and new leads (Radar).

## Data and motion

Fetch `data.json` with a cache-busting query on load and every 60 seconds. Animate number changes. Show "Last synced …". If a refresh fails and a copy is already on screen, keep it and say so.

Approvals, steps, to-dos, email drafts, and tasks overlay the file from `localStorage` key `gwg-command-center-v1` (schema `v: 1`). Outbox kinds: `approval.approve`, `approval.deny`, `approval.undo`, `project.step`, `client.todo`, `email.send`, `email.edit`, `email.undo`, `task.assign`. Cap the outbox at 200.

Orbit: one ring, agents grouped on their department's arc. The arc brightens with that department's activity and turns amber when something in it is waiting on David. Labels stay upright and must not touch a neighbor, an orb, or the seal. Hover or tap draws a connector to the core and lights that arc. Clicking the seal opens the brief and the command bar, titled "What do you need, David?". "Powered by Jarvis" sits under the seal. Three chips read Waiting on you, Active agents, and Deals in progress. `prefers-reduced-motion` freezes the ring.

No service worker. No `console.log`. Escape every string that comes from JSON. No links built from JSON. The only public site link is https://offmarketmindset.com.

Agents, nineteen, no Tester: Jarvis at the center. Marketing: Echo, Amp, Reel, Rank, Atlas. Sales: Radar, Keeper. Operations: Closer, Loop, Stack. Money: Ledger, Yield. Office: Shield, Scout, Index, Mentor, Triage, Blueprint.

## Done when

`docs/index.html` loads from a local server, polls `data.json`, and looks finished at 1440×900 and 390×844. Drawers, approve, deny-with-reason, assign, and Copy JSON work. The prompt pack in `/prompts` matches the board. Contrast holds for paper and bright green on the dark field. Deep green `#22422d` is never used as text on the black-green background.
