# DropdownMenu

A floating menu of actions or options, used by Select triggers and overflow (ellipsis) buttons.

`.{{prefix}}-menu` is the surface (`popover`, 1px `border`, `shadow-overlay`, 5px padding). Inside it:

- `.{{prefix}}-menu__label`: a 12px group heading in `muted-foreground`.
- `.{{prefix}}-menu__item`: a 32px row. Unchecked rows keep a 15px indent so labels align; a checked row (`aria-checked="true"`) leads with a 15px `check` icon in place of the indent and takes weight 500.
- Highlight: hover or `data-highlighted` gives the `accent` ground.
- `.{{prefix}}-menu__shortcut`: a right-aligned shortcut hint in `subtle-foreground`.
- `.{{prefix}}-menu__separator`: a 1px `border` rule.
- Disabled: `aria-disabled="true"`, 55% opacity in `subtle-foreground`.

**The consumer provides** positioning, keyboard handling and focus management. This is static CSS.
