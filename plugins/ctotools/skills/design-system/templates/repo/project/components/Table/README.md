# Table

Rows of records with a `muted` header, `border` row rules and right-aligned ghost row actions.

`.{{prefix}}-table-wrap` > `table.{{prefix}}-table`. Header cells are 42px, uppercase 12px in `muted-foreground`; body rows are 56px. The first column holds `.{{prefix}}-table__primary` (a 30px `.{{prefix}}-avatar--xs` and the name in `heading`); other text cells sit in `muted-foreground`. Status takes a `.{{prefix}}-badge--status` or `--destructive` badge; actions are `.{{prefix}}-btn--ghost.{{prefix}}-btn--icon-sm` buttons in `.{{prefix}}-table__actions`, which take the Sun tint on hover.

Column widths in the source: the client column fills, cadence 130px, status 120px, actions 76px (set with `<col>`).
