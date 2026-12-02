# sprite-diff: drawn Onyx chrome vs. the sprites

Onyx's chrome used to be PNG and GIF sprites. It is now drawn in CSS and SVG.
This harness renders each specimen twice, once with the sprite-era CSS and once
with the current CSS, and compares the pixels at device scales 1, 1.5 and 2.

- `fixtures/before/` is a snapshot of `src/css` and `src/images` from before
  the change (the last commit with sprites). It is the reference. Don't edit it.
- `cases.mjs` lists the specimens: plain HTML using the Onyx classes, the same
  DOM the kinds render.
- `page.html?side=before|after` renders every case with one side's CSS.
- `gallery.html` shows both sides next to each other, zoomed, for a look by eye.

```
node scripts/sprite-diff/run.mjs              # all cases, writes ./report
node scripts/sprite-diff/run.mjs header group # only cases whose id contains one of these
node scripts/sprite-diff/serve.mjs            # serve, then open the printed gallery URL
```

Needs Microsoft Edge or Chrome (set `CHROMIUM_PATH` to override) and `ws`
(from the repository root's node_modules).

## Columns

- **mismatch**: pixels where any channel differs by more than 16/255.
- **shape**: the same, but a pixel only counts if no pixel of the other side
  within 1 device pixel matches it either (forgives sub-pixel shifted edges).
- **mean**: mean absolute difference over all channels.

It also lays every case out under a page-wide `* { box-sizing: border-box }` (as Remochi's stylesheet
has) and fails if any box moves.

Cases marked `texture` (noise), `animated` or `byEye` (no sprite-era equivalent) are listed but not scored: they
are judged by eye. See `report/README.md` for the latest results and the list
of deliberate differences.
