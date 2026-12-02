# The colour roles

Every design system this skill makes defines the same roles in `project/tokens.json`, each with
a `light` and a `dark` value (or one plain value for both). The components, the site and the
package read only these, so a brand restyles everything through them. `scripts/roles.mjs` in
the generated repo is the list the build checks; this page says what each one is for and how to
choose its value.

Most roles are shadcn's names, so Basecoat UI and shadcn/ui read the same `tokens.css`. Write
each value as a hex, or as an alias of a palette token (`"{ink}"`) when it is exactly that
colour. Give every role a `usage` note that names the palette colour it takes, where the source
has one.

Check contrast in both themes: text roles need 4.5:1 on the grounds they sit on (3:1 for text
24px and over, control borders, focus rings and icons). Keep a failing pair the source insists
on, and say so in its usage note and the brand book.

| Role | What it is | How to choose it |
| --- | --- | --- |
| `background` | The page ground. | The brand's main light ground; in dark, its darkest brand colour or a near-black of its hue. |
| `foreground` | Body text on `background`. | The brand's text colour. |
| `card`, `card-foreground` | Cards and panes, and their text. | Usually `background` in light, a step lighter in dark. |
| `popover`, `popover-foreground` | Menus, popovers, dialogs, toasts. | As `card`. |
| `heading` | Headings, the wordmark, strong labels. | The brand's darkest colour in light; white or the lightest in dark. |
| `primary`, `primary-foreground` | The one filled action per view, and its label. | The brand's primary colour. In dark, often the accent. |
| `primary-hover` | `primary` on hover. | A step lighter or darker of `primary`, from the palette. |
| `secondary`, `secondary-foreground`, `secondary-hover` | The quiet button, and quiet surfaces. | A tint of the ground. |
| `muted`, `muted-foreground` | Quiet grounds (table headers, alerts), and help text and captions. | `muted-foreground` must still reach 4.5:1 on `background`. |
| `subtle-foreground` | Placeholders, shortcuts, disabled menu rows, neutral status dots. | Lighter than `muted-foreground`; it may fall below 4.5:1, so it is never the only text a person must read. |
| `accent`, `accent-foreground`, `accent-border` | Hover and highlight grounds: hovered ghost buttons, the highlighted menu row, accent badges. | A pale tint of the brand's accent colour. |
| `highlight`, `highlight-foreground` | The brand's one accent colour, as a thin indicator or fill: the active tab bar, the link underline, fifth day's accent button. | The accent itself; `highlight-foreground` is the text that sits on it. Never body text on light. |
| `destructive`, `destructive-foreground`, `destructive-hover` | Delete actions, invalid fields, overdue status. | The brand's error red if it has one, else a red with 4.5:1 on `background`. |
| `destructive-surface`, `destructive-border`, `destructive-text` | The destructive alert: its ground, outline and text. | A pale tint, a mid tint and a dark shade of `destructive`. |
| `success` | Positive status dots. | A green that reads on `background`; the brand's own if it has one. |
| `border`, `input` | Dividers and control outlines. | A light tint of the text colour. |
| `ring` | The focus ring. | `primary` in light; the accent in dark is common. 3:1 against the ground. |
| `track` | A switch when off, a paused status dot, the xs avatar ring. | Between `border` and `subtle-foreground`. |
| `thumb` | The switch knob and the slider handle. | White, or the lightest ground. |
| `scrim` | Behind a dialog. | The darkest brand colour at about 60% alpha (`#rrggbb99`). |
| `avatar-1` … `avatar-3`, `avatar-foreground` | Initials avatars in a stack, and their initials. | Three palette colours that `avatar-foreground` reads on. |
| `chart-1` … `chart-5` | Chart series, in order. | Palette colours that differ in lightness, not only hue. |
| `sidebar`, `sidebar-foreground`, `sidebar-muted-foreground` | The app shell's sidebar, its text and its group labels. | Often the darkest brand colour in both themes. |
| `sidebar-primary`, `sidebar-primary-foreground` | The active sidebar item's text, and text on it as a fill. | The accent on a dark sidebar. |
| `sidebar-accent`, `sidebar-accent-foreground` | The active or hovered item's ground, and its text. | A step lighter than `sidebar`. |
| `sidebar-border`, `sidebar-ring` | Rules and focus inside the sidebar. | |

The other families need these names too:

- `shadow`: `shadow-overlay` (menus, popovers, dialogs, toasts), `shadow-knob` (switch) and
  `shadow-handle` (slider). Use `none` for a flat brand.
- `radius`: `radius` (controls and cards), `radius-xs`, `radius-sm`, `radius-md`, `radius-ring`
  (the focus ring around a control: `radius` plus the 2px offset) and `radius-full`.
- `spacing`: fifth day's names, where `space-N` is N × 4px: `space-1` to `space-8`, `space-10`,
  `space-12`, `space-14`, `space-18` and `space-20`. A brand's in-between steps take a `-5`
  half step (`space-1-5` is 6px).
- `type.families`: `sans` (the UI face, which the components use) and `mono`. A brand with a
  second face, such as a serif for reading, adds it under its own key (`serif`) and points
  `fifthday.fonts.body` in `design-system.config.json` at it.

The palette (the brand's own names, such as `ink`, `sun` or `forest`) sits alongside the roles
as plain values. It is for the brand book and for role values only: the components never read
it, and `npm run build` fails if `bundle.css` does.
