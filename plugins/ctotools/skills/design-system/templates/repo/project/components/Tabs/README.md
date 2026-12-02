# Tabs

Switch between sibling panels in one view: a `heading` label over a 3px `highlight` indicator.

`.{{prefix}}-tabs__list` (`role="tablist"`) holds `.{{prefix}}-tab` buttons; the bar ends in a 1px `border` rule that fills the remaining width. The selected tab has `aria-selected="true"` (weight 600, `heading` colour, `highlight` indicator); the others sit in `muted-foreground` at weight 500. Disabled tabs are 45% opacity. `.{{prefix}}-tabs__panel` follows with a 15px title and 14px copy.

**The consumer provides** the selection logic and keyboard (arrow key) handling.
