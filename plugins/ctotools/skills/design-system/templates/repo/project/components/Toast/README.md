# Toast

A transient notification in a corner of the screen, with an optional action and a dismiss button.

`.{{prefix}}-toast` is a popover surface with `shadow-overlay`: an 18px icon (`check` for success, `circle-alert` with `.{{prefix}}-toast--destructive` for errors), `.{{prefix}}-toast__copy` (title and description), an optional small outline action, and a 28px ghost dismiss button labelled "Dismiss".

Use `role="status"` for success and `role="alert"` for errors. Keep the description to one sentence.
