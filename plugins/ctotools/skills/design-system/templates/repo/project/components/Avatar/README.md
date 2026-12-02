# Avatar

A round initials or photo marker for a person or company: 32, 40 or 48px, plus a stacked group.

`.{{prefix}}-avatar` (40px) with `--sm` (32) and `--lg` (48): initials on `muted` inside a 1.5px `subtle-foreground` ring, or an `<img>` child for a photo. `.{{prefix}}-avatar--xs` (30px, `track` ring) is the table size. `.{{prefix}}-avatar-stack` overlaps avatars by 12px with a 2px ring in the page colour, cycling the `avatar-1`, `avatar-2` and `avatar-3` grounds with `avatar-foreground` initials.

- Initials are two letters, uppercase.
- Check `avatar-foreground` on each of `avatar-1` to `avatar-3`. Below 4.5:1, give the stack an accessible name (`aria-label="3 people"`).
