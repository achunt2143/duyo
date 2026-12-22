# Changelog

## 1.4.0 — 2026-12-21

- Version bump for Duyo `1.4.0`.

## 1.3.0 — 2026-12-01

- No image files: every Onyx and webOS image (frames, header, toolbar, dividers, checkbox, slider
  knob, spinners, buttons and the rest, 37 PNGs and GIFs with their 1.5× copies) is drawn in CSS
  and SVG, measured from the originals. Sizes and layout are unchanged. The webOS Toolbar and
  ConfirmPrompt grain is generated noise matched to the originals' grain.
- The webOS `Dialog` and `DialogPrompt` can be narrower than the screen: `--onyx-dialog-max-width`
  (default `none`, full width as on webOS) centres it. Its outline now runs down its sides and its
  shadow wraps round the top corners; Enyo 1.0's art cut both off at the sides, which only went
  unseen because the dialog was always full width. A full-width dialog looks as before.
- Onyx keeps its sizes on pages that reset every element to `box-sizing: border-box` (Remochi's
  stylesheet does): its elements declare `content-box` themselves. Before, a labelled `RowGroup`'s
  first row rode up into the caption, and the Popup, ToggleButton, ProgressBar, Slider and
  ProgressButton came out smaller.
- The DividerDrawer's arrow draws the rule through it with the divider's own gradient
  (`--onyx-divider-rule`), so the two meet without a step at every pixel density.
- Open pickers, menus, popups and tooltips use the Onyx font: a floating popup, drawn into `<body>`,
  brings the `onyx` class with it, for pages whose `<body>` does not carry it.
- `Toaster`, `Dialog`, `DialogPrompt` and `ModalDialog` animate out when they close (the reverse of
  how they came in) instead of vanishing.
- A dragged `SlidingView` reaches the end of its travel while the drag is held, so it closes against
  the view under it with a mouse as well as on a touch screen.
- `scripts/sprite-diff` renders each drawing beside the original at 1×, 1.5× and 2× and reports
  the differences, and checks that no specimen moves under a page-wide border-box reset.

## 1.2.0 — 2026-11-24

- Version bump for Duyo `1.2.0` (`remochi@^0.6.0`).

## 1.1.3 — 2026-11-15

- Version bump for Duyo `1.1.3` (`remochi@^0.5.1`).

## 1.1.2 — 2026-11-12

- Version bump for clean `@duyojs/duyo` `1.1.2` workspace release.

## 1.1.1 — 2026-11-12

Part of Duyo 1.1.1, published as the one package `@duyojs/duyo` (see the repository CHANGELOG).

- Exported `./css` directly from `src/css/index.css` and aligned overlay dismissal handling.

## 1.1.0 — 2026-11-01

First version of `@duyo/onyx`, a port of the Onyx theme (enyojs/onyx 2.7.0) to a Duyo pack.

- 56 `onyx.*` kinds: buttons, toggles, radio groups, inputs, sliders, progress, toolbars,
  groupboxes, popups, menus, pickers (including date and time), tooltips, contextual popups,
  drawers, tab bars and tab panels.
- `createOnyxPack({ body })`, `onyxPack`, and `@duyo/onyx/css`.
- Onyx's LESS ported to CSS with `--onyx-*` custom properties.
- Generated types for every kind.
- Date and time pickers take and give plain values (`'2026-10-31'`, `'14:05'`).
- `onyx.RowGroup`, from webOS's Enyo 1.0: a rounded card of rows with an optional caption band, pixel-identical to the original (checked at 1x and 1.5x).
- `onyx.SlidingPane`, `onyx.SlidingView` and `onyx.GrabButton`, from webOS's Enyo 1.0: views that slide over one another, dragged or selected. Position by position and event by event the same as the original, and pixel-identical.
- `onyx.Header` and `onyx.Divider`, from webOS's Enyo 1.0, and a sliding view whose content stacks (a `Header`, a child with `fit` and a `Toolbar` holding an `onyx.GrabButton`), which is what a webOS view is made of. Checked against a three-view screen in the real Enyo 1.0.
- `onyx.AlphaDivider`, `onyx.DividerDrawer`, `onyx.ConfirmPrompt`, `onyx.SwipeableItem`, `onyx.Toaster`, `onyx.Dialog`, `onyx.DialogPrompt` and `onyx.ModalDialog`, from webOS's Enyo 1.0, and a dark `Header` (`dark`): the rest of what a webOS app is made of that Enyo 2's Onyx has no kind for. Checked against the real Enyo 1.0, box by box and pixel by pixel, and a swipe and a drawer tap with the same real mouse input.
- `onyx.Grabber` raises Enyo's drag events; `onyx.TabPanels` cross-fades its panels like Enyo's arranger does.
- Compared with the real Onyx 2.7.0, element by element and pixel by pixel; see the README.
