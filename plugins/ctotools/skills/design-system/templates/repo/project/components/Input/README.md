# Input

A 36px text field, always with a visible label above and optional help below.

Markup: `.{{prefix}}-field` wraps `.{{prefix}}-label`, the control and `.{{prefix}}-help`. Controls: `.{{prefix}}-input`; for a leading icon wrap it in `.{{prefix}}-input-group` with a 16px `.{{prefix}}-icon` first.

- Invalid: `aria-invalid="true"` on the input and `.{{prefix}}-field--invalid` on the field. The outline, ring and help text turn `destructive`; the help says how to fix it ("Enter a valid email address.").
- Disabled: the `disabled` attribute. `muted` ground at 60% opacity.
- Placeholders are examples ("you@company.com"), never a substitute for the label.
- The `input` outline is 1.3:1 on the ground, as the source draws it, so the label is what identifies the field.

**The consumer provides** the label, the value or placeholder, and optional one-sentence help.
