# Button

The one action component: primary, secondary, outline, ghost, link and destructive, in three sizes plus icon-only.

| Variant | Class | Use |
| --- | --- | --- |
| Primary | `.{{prefix}}-btn` | The one filled action per view: `primary`, hover `primary-hover`. |
| Secondary | `.{{prefix}}-btn--secondary` | The quiet partner of a primary: Cancel, Back. `secondary`, hover `secondary-hover`. |
| Outline | `.{{prefix}}-btn--outline` | Secondary actions on cards and toolbars (Filter, View). |
| Ghost | `.{{prefix}}-btn--ghost` | Icon actions in tables, toasts and dialog headers. |
| Link | `.{{prefix}}-btn--link` | Inline navigation; `heading` label over a 2px `highlight` underline. |
| Destructive | `.{{prefix}}-btn--destructive` | Delete and End actions only, never as the default. |

Sizes: `.{{prefix}}-btn--sm` (32px, 13px label), default (36px, 14px), `.{{prefix}}-btn--lg` (40px, 15px). Icon-only: `.{{prefix}}-btn--icon` (36px square) or `.{{prefix}}-btn--icon-sm` (28px, 6px radius) inside tables, toasts and dialogs.

**The consumer provides** the label (sentence case, verb plus object: "Send invoice") and optionally one leading 16px Lucide icon. Icon-only buttons need an `aria-label`.

- One primary per view. Pair it with secondary, never with a second primary.
- Disabled is the `disabled` attribute (or `aria-disabled="true"` on a link): 50% opacity, same shape.
- Focus is the shared 2px `ring` with a 2px offset; don't remove it.
