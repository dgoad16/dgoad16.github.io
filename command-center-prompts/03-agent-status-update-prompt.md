# Agent status update

Use this when one agent is reporting in, so Jarvis can refresh that agent's row in `docs/data.json`. Paste the result into that agent's object. Do not invent clients, dollars, or follower counts. If the work is demo, say so in the sentence.

Do not create or rename an agent. Do not add an agent named Tester. If the note is about a real person, replace the name with the fake client already on the board, or drop the name.

## What to return

One JSON object, no markdown around it:

```json
{
  "id": "echo",
  "status": "active",
  "currentTask": "One sentence a person can read on a phone.",
  "queue": [
    { "id": "q-echo-1", "title": "Short next action", "status": "waiting", "due": "2026-12-17" }
  ],
  "update": {
    "at": "2026-12-15T08:10:00-05:00",
    "text": "One or two sentences. What changed since the last note."
  }
}
```

`status` is `active`, `waiting`, `blocked`, or `idle`.

- `active` — working now.
- `waiting` — blocked on David or on another agent, and the board should look gold.
- `blocked` — stuck, and the board should look red. Also add an alert if David needs to see it today.
- `idle` — nothing in motion.

`currentTask` is the line under the agent on the Team view and in the orbit tooltip. It should name the work, not the status word.

`queue` is the next few items only. `due` is `YYYY-MM-DD` or omit it. Reuse an existing queue id when the item is the same piece of work.

`update.at` is Detroit time. `update.text` is what happened, in plain language. No metrics you were not given.

## Alerts

If the status is `blocked`, or a due date is already past, also return an alert for `docs/data.json` `alerts[]`:

```json
{ "id": "al-echo-1", "level": "stuck", "agent": "echo", "text": "One sentence David can act on." }
```

`level` is `stuck`, `overdue`, or `lead`. Radar uses `lead` for a new web form. Do not include a person's real name.

## Tasks David assigned

If he assigned work from the board, it arrives as an outbox entry `task.assign`. Fold that task onto the agent's queue as a new item with `status: "assigned"` and the same due date. Do not delete it from the outbox. The board reads his copy from the browser until the file also contains it, and a matching `id` in the file is ignored while the browser copy exists.

## Cadence

A working agent should leave one update on the days it did something. A blocked agent should leave an update the morning it is still stuck, not a new paragraph every hour. Keep `updates` to the latest few. Drop notes older than a couple of weeks when you merge.
