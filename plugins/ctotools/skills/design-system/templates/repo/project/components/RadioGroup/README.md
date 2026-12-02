# RadioGroup

A set of 16px round options where exactly one is chosen.

Markup: a `role="radiogroup"` wrapper with an `aria-label`, then one `<label class="{{prefix}}-check"><input class="{{prefix}}-radio" type="radio" name="…">Label</label>` per option. The checked option gets a 1.5px `primary` ring and an 8px `primary` dot. Use for two to five options; beyond that, use a Select.
