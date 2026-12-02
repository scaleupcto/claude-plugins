# Select

Choose one option from a list: a native select or a custom trigger that opens a DropdownMenu.

- `.{{prefix}}-select` styles a native `<select>` with a 16px chevron. Prefer it: it's accessible and right on mobile. An empty state is a disabled, selected first option with `required` on the select, which shows the placeholder in `muted-foreground`.
- `.{{prefix}}-select-trigger` is a button for a custom listbox, inside a `.{{prefix}}-select-wrap`. It holds a `<span>` value and a 16px `chevron-down` that rotates 180° when `aria-expanded="true"`. The listbox is a `.{{prefix}}-menu` with `role="listbox"` and the `hidden` attribute, positioned 4px under the trigger at its full width. Each `role="option"` row carries a `check` icon that shows only on the `aria-selected="true"` option.
- The preview's script is the reference behaviour: click or ArrowUp/ArrowDown opens it on the selected option; the arrow keys move the `accent` highlight (`aria-activedescendant`); Enter or Space chooses; Escape, Tab or a click outside closes it and returns focus to the trigger.

**The consumer provides** the label, the options and the help text, plus that open, close and keyboard logic in their framework (bundle.css is static).
