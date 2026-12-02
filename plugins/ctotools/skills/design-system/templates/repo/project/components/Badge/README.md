# Badge

A 24px pill for status, counts and labels.

| Variant | Class | Use |
| --- | --- | --- |
| Primary | `.{{prefix}}-badge` | Counts ("12"), strong labels. |
| Secondary | `.{{prefix}}-badge--secondary` | Neutral status with a dot. |
| Outline | `.{{prefix}}-badge--outline` | Low-emphasis tags. |
| Status | `.{{prefix}}-badge--status` | Secondary with a `border` outline, as in tables. |
| Destructive | `.{{prefix}}-badge--destructive` | Overdue, failed. |
| Accent | `.{{prefix}}-badge--accent` | New, Active on a card. `accent` ground with an `accent-border` outline. |

Status dots are a 6px `.{{prefix}}-dot` before the word: `--success` (Active), `--neutral` (Paused, Onboarding: `subtle-foreground`), `--paused` (`track`), or plain (`currentColor`) inside a destructive badge.

**The consumer provides** one or two words in sentence case, optionally a dot or a 13px icon. Never colour alone: the word carries the meaning.
