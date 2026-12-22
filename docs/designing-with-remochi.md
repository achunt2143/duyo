# Designing with Remochi in Duyo

Start by imagining the part of the screen someone will read for a minute.
Give that part the most room. The surrounding tools should be easy to find
when needed and easy to ignore while reading.

## A quiet place to work

Place the title, the first line and the next action on a few common edges.
Group related controls by spacing. Let several rows share a matte surface.
A single curved edge is enough to show where a new panel begins. In
Designer, the canvas should draw the eye first, then the selected component
and its properties. Keep the tree legible even when the preview is colourful.

Use a `remochi.List` with `remochi.Item` for destinations. On versions of
Remochi with the `mochi-navigation` class, put it on the list host via
`classes`. The items then read as a continuous column. Use the Item’s
`selected` property to keep the current destination visible. Keyboard focus
can move while the selection stays put.

## Words and marks

Give a `remochi.Button` a short verb in `content`. The control supplies the
caps and the press movement. Let a long translation take a new line with
both caps intact. Use an icon to help someone recognise a place, a file or
a state. Keep the name visible. A decorative mark belongs to the row’s tap
target. Give an independently actionable icon its own accessible name.

Align ordinary counts in a quiet column with tabular numerals. A badge
draws attention to a state. Leave its colours to the theme by default.
When a custom background matters, choose the foreground too and check
the pair over the selected row in both themes.

## Review in the preview

1. Use a full name, a long title and a nonzero count. Read down the left
   edge and across to the secondary information.
2. Select an item, move the pointer away and tab to a command. The current
   row and focused command should both be clear.
3. Reduce the canvas width with the detail panel open. Keep related fields
   together, the back action available and the focused item in view.
4. Switch themes and turn motion off. Look for the same reading order,
   distinct selection and an obvious place to continue.

These choices belong to the Remochi view and its pack. Other packs can
express the same interactions in their own visual language.
