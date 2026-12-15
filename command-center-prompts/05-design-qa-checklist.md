# Design QA checklist

Serve `docs/` over HTTP. Do not open the file directly. Check 1440×900 and 390×844. Then check `prefers-reduced-motion: reduce`.

## Both sizes

- No console errors. No horizontal page scroll. The only sideways scroll is inside a strip that is meant to swipe (Today pills, client columns, alerts on a phone).
- "Demo data" is visible. "Last synced just now" is visible.
- Paper text `#fafaf7` and green `#49d96c` read clearly on `#07110c`. Deep green is not used as text.
- No agent named Tester. Team says no one by that name is on the board. Nineteen agents, Jarvis in the core.
- Approve shows "Approved" on the card and a toast that it was saved on this device. Deny asks for a reason, then shows "Denied" and the reason. Undo clears it. Reload keeps the choice.
- A checklist tick toasts and survives reload.
- Command bar opens with the button and with Ctrl K or ⌘K. `@Echo` selects Echo. A task of at least a few words appears under Assigned by David and in Echo's detail. Copy JSON contains a `task.assign` entry. The toast does not claim a server received it.
- Email Approve and send toasts that nothing was emailed.
- Escape closes the top layer: modal, then the prompt, then the drawer.

## Desktop 1440×900

- Left rail, seven items, Inbox badge. No bottom tab bar.
- Command fits the viewport: brief, today, alerts, orbit, Needs You, projects, scoreboard. The seal is the Go With Goad logo, with "Powered by Jarvis" under it, not a G|G headline. Agent names stay upright and do not touch a neighbor. Department arcs and the three count chips stay clear of the seal.
- Scoreboard followers match the sum of the five social counts. Money net equals income minus expenses. Pending pipeline is the sum of the three pending rows.
- Drawer is a right sheet, not the full window. Needs You and Projects scroll inside their columns if the list is long.
- Clients is a sideways board. Social shows five platforms, a trend, and posts. Projects shows the week calendar and the project list.

## Phone 390×844

- Bottom tab bar, seven labels, not covered by the home indicator. No left rail.
- Command stacks. The seal is smaller, and the agents sit in a horizontal scroller under it. Names fit the screen. The scroller sits above the tab bar.
- A detail is a full-screen sheet. Inputs are 16px so iOS does not zoom the page.
- Clients columns swipe. Social cards stack or swipe without widening the page.
- Today pills and alerts swipe inside their row.

## Motion

With reduced motion, rings and count-ups do not travel. Nodes stay on their base angles. Focus rings still show on keyboard use.

## Copy

No real client, no phone number, no street address, no real email. Social posts are marked demo. Money says it is not the books. The only outbound site link is https://offmarketmindset.com.
