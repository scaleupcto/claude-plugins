# Alert

An inline message that stays in the page: informational or destructive.

`.{{prefix}}-alert` (`muted` ground, `border` outline) with an 18px icon, then `.{{prefix}}-alert__copy` holding `.{{prefix}}-alert__title` and `.{{prefix}}-alert__description`. Use `info` for neutral alerts and `triangle-alert` with `.{{prefix}}-alert--destructive` for failures. The destructive variant uses `destructive-surface`, `destructive-border` and `destructive-text`, all taken from the Pencil file.

Give the info alert `role="status"` and the destructive one `role="alert"`. Say what happened and what to do next.
