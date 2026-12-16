# Brand kit — Go With Goad Command Center

Source of truth: the CSS variables and font link on https://offmarketmindset.com, read from the live page. Do not invent a palette. Do not use the old podcast line "Sold with a Gray and Goad."

## From the site

| Token on the site | Hex | Use on the board |
| --- | --- | --- |
| `--color-green-deep` (also `theme-color`) | `#22422d` | Deep green fields and glows. Never as text on `#07110c`. That pair fails contrast. |
| `--color-green-bright` | `#49d96c` | Primary glow, links, positive deltas, primary buttons. |
| `--color-green-deeper` | `#182f20` | Supporting dark green. |
| `--color-green-tint` | `#2eb24c14` | Wash only. |
| `--color-ink` | `#353535` | Not used as the HUD background. |
| `--color-paper` | `#fafaf7` | Primary text. |

Fonts the site loads, self-hosted as latin woff2 in `docs/fonts/`:

- Barlow Condensed — display, wordmark, big numbers.
- Geist — body.
- Geist Mono — labels, kickers, the sync line.

The seal on the site is a circular "GO WITH GOAD / REAL ESTATE" mark with a G|G monogram. Use that file: `docs/assets/go-with-goad-logo.png`, saved from `https://offmarketmindset.com/images/logo.png`. The site does not publish an SVG of it. Do not redraw the monogram, and do not paste the Real Estate One logo.

## HUD derivatives

These are not on the marketing site. They exist so the dark board stays in the same greens.

| Token | Hex | Use |
| --- | --- | --- |
| Background | `#07110c` | Page, `theme-color` for the dark chrome. |
| Card | `rgba(8, 22, 16, 0.78)` | Panels. |
| Muted text | `#d5e4da` | Secondary copy. |
| Faint text | `#9fb5a6` | Meta, periods, idle. |
| Line | `rgba(73, 217, 108, 0.28)` | Borders. |
| Gold | `#e4c16a` | Waiting, overdue, and the Demo data tag only. Not a brand color. |
| Danger text | `#ffb4ac` | Deny, blocked, down deltas. |
| Blocked orb | `#ff8d84` | Status color on a node. |

Primary button: `#49d96c` fill, `#07110c` text. Deny is a ghost button with `#ffb4ac` text, not a solid red fill.

Checked contrast: `#fafaf7` on `#07110c` is strong. `#49d96c` on `#07110c` is strong. `#22422d` on `#07110c` fails. Do not set deep green as a text color on the dark field.

## Voice

"I am not your salesman. I am the friend who happens to know real estate." Short sentences. Local towns by name: Grosse Ile, Trenton, Woodhaven, Allen Park, Brownstown, and the rest of Downriver. Say the quiet thing, then the number. No hype, no fair-housing steering.

Funnel caption: Show up · Say it plain · Close.
Orbit status: Online · Numbers out loud.

## Do not

- Do not add an agent named Tester.
- Do not put David's phone or email on the public board.
- Do not use reviewer names from the marketing site as if they were clients.
- Gold is a status color. The glow is green.
