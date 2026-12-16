# Data schema — `docs/data.json`

`schemaVersion` is `1`. `demo` is `true` on any public build. `disclaimer` states that people, emails, deals, and counts are fictional. `updatedAt` is an ISO timestamp with a Detroit offset (`-05:00` or `-04:00`). The board refetches the file every 60 seconds.

Times are `America/Detroit`. Do not put real names, real inboxes, street addresses, or phone numbers in any string.

## Top level

```json
{
  "schemaVersion": 1,
  "demo": true,
  "disclaimer": "",
  "updatedAt": "2026-12-15T08:40:00-05:00",
  "brand": { "name": "", "owner": "", "market": "", "brokerage": "", "site": "", "tagline": "" },
  "brief": { "bullets": ["", "", ""] },
  "agents": [],
  "approvals": [],
  "projects": [],
  "scoreboard": { "metrics": [] },
  "social": { "platforms": [] },
  "emails": [],
  "clients": [],
  "today": [],
  "deadlines": [],
  "money": {},
  "content": [],
  "alerts": [],
  "tasks": []
}
```

`brief.bullets` is exactly three strings. The Command view prints them as 01, 02, 03.

## Agents

Nineteen agents. Ids: `jarvis`, `echo`, `amp`, `reel`, `rank`, `atlas`, `radar`, `keeper`, `closer`, `loop`, `stack`, `ledger`, `yield`, `shield`, `scout`, `index`, `mentor`, `triage`, `blueprint`. Never `tester`.

```json
{
  "id": "echo",
  "name": "Echo",
  "role": "CMO",
  "title": "Brand and content",
  "department": "marketing",
  "status": "active",
  "currentTask": "",
  "queue": [{ "id": "q-amp-1", "title": "", "status": "waiting", "due": "2026-12-17" }],
  "updates": [{ "at": "2026-12-15T07:55:00-05:00", "text": "" }]
}
```

`department` is `command`, `marketing`, `sales`, `operations`, `money`, or `office`. `status` is `active`, `waiting`, `blocked`, or `idle`.

Departments share one orbit, in this order: Marketing (Echo, Amp, Reel, Rank, Atlas), Sales (Radar, Keeper), Operations (Closer, Loop, Stack), Money (Ledger, Yield), Office (Shield, Scout, Index, Mentor, Triage, Blueprint). Jarvis is the core, not on the ring. An agent with `waitingOn: "david"`, or an open approval owned by that agent, turns their department arc amber.

## Approvals

```json
{
  "id": "ap-newsletter",
  "kind": "draft",
  "title": "",
  "owner": "echo",
  "priority": "high",
  "createdAt": "",
  "summary": "",
  "context": "",
  "from": "Echo",
  "completesStep": { "projectId": "weekly-newsletter", "stepId": "approve" },
  "attachments": [{ "name": "downriver-week-draft.txt", "note": "" }],
  "body": ""
}
```

`completesStep` is optional. Approving ticks that project step on the device. Denying does not.

## Projects

```json
{
  "id": "weekly-newsletter",
  "title": "",
  "owner": "echo",
  "featured": true,
  "summary": "",
  "detail": "",
  "steps": [{ "id": "theme", "label": "Pick theme", "done": true }]
}
```

`featured: true` projects sit on the Command HUD. Others show on the Projects view. Progress is the share of steps that are done, after local overrides.

## Scoreboard

`scoreboard.metrics[]`: `{ id, label, value, delta, period, history }`. Ids used by the HUD: `followers`, `engaged`, `leads`, `appointments`, `closings`. `delta` is a percent. The page replaces the followers value with the sum of each platform's latest history point, and the 7-day delta from that same series, so the tile matches Social.

## Social

```json
{
  "id": "instagram",
  "name": "Instagram",
  "handle": "david_goad_mirealtor",
  "history": [4422, 4820],
  "posts": [{ "id": "ig-1", "title": "", "reach": 0, "likes": 0, "comments": 0, "postedAt": "", "note": "Demo performance. Not a live pull." }]
}
```

Platform ids: `instagram`, `facebook`, `tiktok`, `youtube`, `x`. Handles: `david_goad_mirealtor`, `David Goad, Realtor`, `davidgoadmirealtor`, `david_goad_mi_realtor`, `dgoad16`. `history` is one number per day, oldest first, about 30 points, ending higher than the start and higher than 7 days earlier. Posts are demo.

## Emails

```json
{
  "id": "em-lender",
  "bucket": "needs_reply",
  "priority": "high",
  "fromType": "lender",
  "fromName": "Northline Lending desk",
  "subject": "",
  "receivedAt": "",
  "waitingOn": "",
  "preview": "",
  "body": "",
  "suggestedReply": ""
}
```

`bucket`: `needs_reply`, `waiting`, `fyi`. `fromType`: `client`, `lender`, `title`, `agent`, `vendor`. `fromName` is a desk or a fake client, never a real address. No `example.com` mailboxes.

## Clients

```json
{
  "id": "c-ellis",
  "name": "Morgan Ellis",
  "side": "buyer",
  "stage": "lead",
  "city": "Taylor",
  "property": "Ranch",
  "next": { "label": "Consult", "at": "2026-12-18T16:00:00-05:00" },
  "todos": [{ "id": "t1", "label": "Book the consult", "who": "david", "done": false }],
  "timeline": [{ "at": "", "label": "" }],
  "documents": [{ "id": "d1", "label": "Buyer agency disclosure", "status": "missing" }]
}
```

`side` is `buyer` or `seller`. Buyer stages: `lead`, `consult`, `search`, `showing`, `offer`, `contract`, `inspection`, `appraisal`, `clear`, `closed`. Seller stages use `prep` and `live` instead of `search` and `showing`. `property` is a type (Ranch, Colonial), not an address. `who` on a to-do is `david` when it is his.

## Today, deadlines, money, content, alerts

Today: `{ id, date, time, kind, title, place, detail, clientId }`. `kind` is `showing`, `deadline`, `photos`, or `call`. `place` is a city or "Desk" or "Call", not a street.

Deadlines: `{ id, kind, label, clientId, dueAt }`. `kind` is `inspection`, `appraisal`, `financing`, or `closing`.

Money: `{ mtdIncome, mtdExpenses, note, pending[], expenses[] }`. Pending items: `{ id, label, city, side, stage, amount, expected }`. Expenses: `{ id, label, amount }`. Amounts are whole dollars. The note says this is Ledger's demo snapshot, not the books.

Content: `{ id, date, time, title, channel, owner, status, note }`. `owner` is `echo`, `amp`, or `reel`. `status` is `scheduled`, `draft`, or `blocked`. The note says the slot is not really scheduled.

Alerts: `{ id, level, agent, text }`. `level` is `stuck`, `overdue`, or `lead`. `agent` is an agent id.

## Tasks

`tasks` in `data.json` is the seeded list and may be empty. Tasks David assigns in the UI are not written back into the file. They live in `localStorage` and in the outbox.

```json
{
  "id": "task_…",
  "agentId": "echo",
  "agentName": "Echo",
  "title": "First line, at most 80 characters",
  "instructions": "Full instruction, including an @Name if he typed one",
  "due": "2026-12-18",
  "priority": "normal",
  "status": "assigned",
  "source": "david",
  "createdAt": "2026-12-15T21:00:00.000Z",
  "related": { "type": "client", "id": "c-ellis" }
}
```

`due` is `YYYY-MM-DD` or `null`. `priority` is `low`, `normal`, or `high`. `source` is `david` for anything he assigned from the board. `related` is `null` or `{ type, id }` pointing at the detail he had open (`approval`, `project`, `email`, `client`, `post`, `content`, `today`, `money`, `agent`).

Seeded tasks in `data.json` use the same fields. Only rows with `source: "david"` join the Assigned by David list. A local task with the same `id` wins over the file.

## Outbox

Each local change appends:

```json
{
  "id": "ob_…",
  "kind": "task.assign",
  "at": "2026-12-15T21:00:00.000Z",
  "payload": {}
}
```

Kinds:

| Kind | Payload |
| --- | --- |
| `approval.approve` | `{ id, title, completesStep }` |
| `approval.deny` | `{ id, title, reason }` |
| `approval.undo` | `{ id, previous }` |
| `project.step` | `{ projectId, stepId, label, done }` |
| `client.todo` | `{ clientId, todoId, label, done }` |
| `email.send` | `{ id, subject, body }` |
| `email.edit` | `{ id, subject, body }` |
| `email.undo` | `{ id, subject }` |
| `task.assign` | `{ task }` the full task object |

Copy JSON downloads `{ exportedAt, note, outbox }`. The note says nothing was sent to a server. The outbox stops at 200 entries.

`localStorage` key `gwg-command-center-v1`:

```json
{ "v": 1, "decisions": {}, "steps": {}, "tasks": [], "emails": {}, "todos": {}, "outbox": [] }
```

`decisions[id]` is `{ state: "approved"|"denied", reason, at }`. `steps` and `todos` are maps of `"projectId:stepId"` or `"clientId:todoId"` to a boolean. `emails[id]` is `{ state: "sent"|"edited", body, at }`. A file with `v` other than `1` is ignored and replaced.
