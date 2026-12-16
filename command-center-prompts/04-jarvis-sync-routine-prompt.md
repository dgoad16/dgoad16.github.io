# Jarvis sync routine

Jarvis merges the agents' notes into `docs/data.json`, then the open boards pick it up within 60 seconds. This does not send email, post to social, or move a real deal.

## Before editing

1. Read `docs/data.json` and `prompts/02-data-schema.md`.
2. Confirm `demo` is still `true` and the disclaimer is still there.
3. Confirm there is no agent named Tester, and no real client name, phone, street, or inbox slipped in.
4. Set `updatedAt` to now in `America/Detroit`.

## What to merge

From each agent's status note (`03-agent-status-update-prompt.md`):

- Set that agent's `status` and `currentTask`.
- Replace `queue` with the note's queue when the note includes one.
- Prepend `update` onto `updates`. Keep the newest four.
- Add or refresh an `alerts` row when the note includes one. Remove an alert when the agent is no longer blocked and the overdue item is done.

From David's outbox (Copy JSON):

- `approval.approve` / `approval.deny`: leave the decision in the browser. Do not delete the approval from the file unless David asked the draft to leave the board. If `completesStep` was approved, set that project step's `done` to `true` in the file so a new browser agrees.
- `approval.undo`: set the step back if the file had been ticked.
- `project.step` and `client.todo`: write `done` onto the matching step or to-do.
- `email.send` / `email.edit`: do not mark a real message sent. You may store the edited draft on the email as `suggestedReply` if David wants the next browser to see his wording. Keep the body labeled demo.
- `task.assign`: append the task to `tasks` if that `id` is not already there, and add a matching queue row on the agent. `source` stays `david`.

Do not invent follower numbers. If a social refresh is in scope, replace a platform's `history` with the new demo or measured series and leave the last point as the count the scoreboard will sum. Keep the "demo" note on posts.

## Brief

Rewrite `brief.bullets` as three sentences for today: what needs a yes, what is stuck or due, and what arrived overnight. Use the same fake names already on the board.

## Today and deadlines

`today` is this Detroit date. Drop yesterday's events. Keep the four deadline kinds (inspection, appraisal, financing, closing) pointed at fake clients. `content` is this week only, owners Echo, Amp, and Reel.

## After editing

Check the JSON parses. Counts to sanity-check:

- 19 agents, none named Tester.
- Three brief bullets.
- Social histories end higher than they start.
- `money.expenses` sums to `mtdExpenses`.
- Pending amounts are the pipeline, not added into month income.

Commit `docs/data.json` with a message that says what moved, for example `Sync Tuesday board: Loop still blocked on inspection`. Open boards refetch within 60 seconds. They do not need a reload unless the browser is offline.

If `window.GWG_WRITEBACK` is later pointed at this routine, it receives `{ id, kind, at, payload }` and should be idempotent on `id`.
