# Slider

Pick a number from a range by dragging, with the value read out above.

`<input class="{{prefix}}-slider" type="range">` inside a `.{{prefix}}-meter`, with the value in an `<output>`. The rail is a 6px `border` track filled with `primary` up to the 18px `thumb` handle (2px `primary` ring, `shadow-handle`). WebKit needs the fill as `--value` (a percentage) on the input, which the preview's script sets on input; Firefox draws it natively.
