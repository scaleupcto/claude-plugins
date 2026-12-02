# Dialog

A modal confirmation on the `scrim`.

`.{{prefix}}-scrim` > `.{{prefix}}-dialog` (`role="dialog"`, `aria-modal`, `aria-labelledby`), with `.{{prefix}}-dialog__header` (title, a 28px ghost close button, description), `.{{prefix}}-dialog__body` (form fields) and `.{{prefix}}-dialog__footer` (small buttons over a `border` rule).

- The title is a question for confirmations ("Delete this project?"); the primary button repeats the verb ("Delete project"); the cancel action is "Cancel".
- For irreversible actions, ask the person to type a word to confirm, as here.

**The consumer provides** focus trapping, Escape to close and returning focus to the trigger.
