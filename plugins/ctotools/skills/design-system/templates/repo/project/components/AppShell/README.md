# AppShell

The product layout: a 214px sidebar beside a content pane.

`.{{prefix}}-shell` > `nav.{{prefix}}-sidebar` and `main.{{prefix}}-pane`.

- The sidebar keeps its `sidebar` ground in both themes. Its brand row is the reverse mark (`assets/Logos/mark-reverse.svg`) and the name in live text.
- `.{{prefix}}-sidebar__label` is an uppercase group label in `sidebar-muted-foreground`. `.{{prefix}}-sidebar__item` is a 34px row with a 16px icon; the current page has `aria-current="page"`, `sidebar-primary` text on `sidebar-accent`. The user block sits at the bottom over a `sidebar-border` rule.
- The pane has a header (17px title, 13px subtitle, small primary action), `.{{prefix}}-stats` tiles on `muted` with 22px numerals, and a `.{{prefix}}-list` of rows.

