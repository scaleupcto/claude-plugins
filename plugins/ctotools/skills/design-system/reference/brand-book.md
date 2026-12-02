# The brand book: project/README.md

Every reader of the design system, person or agent, starts here, so it is a brand book, not a
file listing. Open with one paragraph that says what the brand looks and sounds like in a
sentence each (for example: "a navy-and-yellow system: Ink carries the structure, Sun is the
single accent, and everything is set in one family"), and which sources it was built from.
Then these sections, in this order. Every rule names the tokens it is about, in backticks.

## Content fundamentals

How the brand writes: how the name is written (and never written), spelling (British or
American), case (sentence case for titles and buttons?), person ("you" and "we"), tone, what
buttons say (verb plus object), how errors and help text read, punctuation habits (emoji,
exclamation marks, separators). Quote real examples from the sources.

## Colour

What each palette colour is for and the share it takes (for example 60/30/10). Then the rules:
which role is the one filled action, where the accent may and may not go, which pairs fail
contrast and so are kept to non-essential text, how status colours are used (never colour
alone), the sidebar, charts, and anything the dark theme does differently.

## Type

The families and where each one goes, the weights in use, where the fonts come from (self-hosted
in `fonts/`, with their licence), and the scale: which style is for page titles, card titles,
body, help text and labels. Line height wherever text wraps.

## Shape, spacing and elevation

Radii and what takes each one, control heights, the default gaps (naming the `space-*`
tokens), which layers cast a shadow and which are flat, the focus ring, disabled states, and
the dialog scrim.

## Logo

Which file to use on which ground (`lockup.svg` on light, `lockup-reverse.svg` on dark, any
one-colour versions), clear space, minimum sizes, what favicons and app icons use, and the
don'ts from the guidelines (recolour, stretch, rotate, retype, busy backgrounds).

## Iconography

The icon set (Lucide unless the brand has its own), stroke and size, how icons take colour, and
how status is shown.

## Components

One paragraph: the 21 components in `components/bundle.css` with the class prefix, which
values came from the sources and which are the templates' defaults, and how to use them (load
`tokens.css`, then `bundle.css`, and wrap a region in `.<prefix>-root`).

## Not synced

Everything that isn't a straight copy from the sources, so a reader knows what to trust: values
chosen because the sources don't give them (most often the dark theme, the extra roles and
the component sizes), names given to values the sources leave unnamed, sources that disagree
and which one won, failing contrast kept from the sources, and logo variants made by recolouring
existing artwork. Date each decision.

# Asset group READMEs

`project/assets/Logos/README.md` lists every logo file with the ground it is drawn for, its
colours, and any file that was recoloured from another rather than taken from the sources.
`project/assets/Icons/README.md` comes from the templates; add to it if the brand uses icons
beyond the template set.
