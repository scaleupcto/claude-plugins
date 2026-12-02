# Card

A bordered surface grouping one subject: header, body and an optional action footer.

`.{{prefix}}-card` > `.{{prefix}}-card__header` (title row with `.{{prefix}}-card__title` and an optional badge, then `.{{prefix}}-card__description`), `.{{prefix}}-card__body` (here a `<dl>` of `.{{prefix}}-pair` key/value rows), and `.{{prefix}}-card__footer` (right-aligned small buttons over a `border` rule).

- Flat: a 1px `border`, no shadow. Shadows belong to floating layers only.
- Footer actions are small (32px): secondary first, primary last.
