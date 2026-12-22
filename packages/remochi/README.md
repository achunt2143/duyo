# @duyojs/duyo/remochi

> In this repository this is the workspace `@duyo/remochi` (private). It is published inside the one package `@duyojs/duyo`, and an app imports it as `@duyojs/duyo/remochi`. See [packages/duyo](../duyo).

Every [Remochi](https://www.npmjs.com/package/remochi) component as a Duyo kind.

See [Designing with Remochi](../../docs/designing-with-remochi.md) for layout, emphasis and preview checks.

This is an ordinary pack. It is built with `adapt()` from `@duyojs/duyo/react`, depends on the
framework only through public exports, and is optional: nothing in `@duyojs/duyo`,
`@duyojs/duyo/layout` or `@duyojs/duyo/react` knows it exists. See [docs/writing-a-pack.md](../../docs/writing-a-pack.md)
to build one for another library.

Requires `remochi` ^0.7.0, a peer dependency, so your app chooses the version:

```bash
npm install @duyojs/duyo remochi
```

```tsx
import '@duyojs/duyo/remochi/css';
import { kind, KindRegistry, createRuntime } from '@duyojs/duyo';
import { basePack, createRenderer, installPack, renderInto } from '@duyojs/duyo/react';
import { createRemochiPack } from '@duyojs/duyo/remochi';

const mochi = createRemochiPack({ theme: { defaultTheme: 'dark' } });
const packs = [basePack, mochi];
const registry = new KindRegistry();
packs.forEach((pack) => installPack(registry, pack));

kind({
  name: 'App.Settings',
  kind: 'duyo.FittableRows',
  components: [
    { kind: 'remochi.Header', content: 'Settings' },
    { kind: 'remochi.Toggle', name: 'wifi', onChange: 'wifiChanged' },
    { kind: 'remochi.Button', content: 'Save', variant: 'affirmative', ontap: 'save' },
  ],
  wifiChanged(sender, event) { console.log(event.value); },
  save() { /* ... */ },
}, { registry });

const runtime = createRuntime({ registry });
renderInto(runtime.create({ kind: 'App.Settings' }), createRenderer(packs), document.getElementById('root')!);
```

## Kinds

All Remochi components, plus `remochi.WizardStep`. A test fails if Remochi exports a
component the pack does not cover.

| Group | Kinds |
| --- | --- |
| Buttons | `Button`, `ToolButton`, `TileButton`, `FilterButton`, `ViewSelectButton`, `Toggle`, `Checkbox`, `Radio` |
| Fields | `Input`, `TextArea`, `RichText`, `Dropdown`, `NumberInput`, `Slider`, `DateInput` |
| Display | `ProgressBar`, `Spinner`, `Badge`, `Avatar`, `Header`, `Label`, `Subheader`, `Divider`, `WordDivider`, `NubbinDivider` |
| Lists and data | `Breadcrumb`, `IndexBar`, `Item`, `List`, `ListHeader`, `ListItem`, `GridList`, `GridListImageItem`, `Table`, `Pagination` |
| Panels | `Repanel`, `FloatingPanel`, `RepanelStack`, `Collapsable`, `CollapsableHeader`, `CollapsableItem`, `CollapsableFooter` |
| Sliding menu | `SlidingMenu`, `SlidingMenuContentShifter`, `SlidingMenuItem`, `SlidingMenuItemGroup` |
| Overlays | `Dialog`, `DialogSurface`, `PopupPanel` |
| Media | `Video` |
| Flow | `Wizard`, `WizardText`, `WizardStep` |
| Theme | `ThemeWrapper` |

All are `remochi.<Name>`. Published defaults match Remochi's own, so an unconfigured kind
looks exactly like the plain component.

## Choosing a control

Use `Button` for a written command, `ToolButton` for a named local action such as
clearing a field and `TileButton` for a launch target. A `FilterButton` takes
`active`, an optional `count` and an appearance of `line` or `soft`. Its owner
updates the selection on `ontap`. Use `Radio` for one saved choice in a group.

Set `interactive: true` on an `Item` to give the row one tap target and keyboard
focus. Use `variant: 'plain'` for custom row content. For an independent switch,
leave the row passive and set `childrenPlacement: 'right'`. Use `Slider.compact`
where a separate readout already shows the value. Supply `attributes['aria-label']`
on the kind. The adapter passes the name to the interactive element, including
when the name changes.

`Breadcrumb.current` identifies the current path segment. Set `first` on the
first segment to omit its leading chevron. `IndexBar` takes an array of
`{ value, label?, disabled? }` items and raises `onSelect` with `{ value }`.
For an `Avatar`, use `initials` for a custom monogram and `pixels` for a specific
size. Use `WizardText.part` for a step title or description. Use `DialogSurface`
only inside a host that manages the overlay, dismissal and focus itself.

## How Remochi maps to Duyo

**Events.** A control with a value raises `onChange` with `{ value }` (`doChange()`); text
fields raise `oninput` / `onchange` (and `onfocus`); `remochi.Input` also raises `onenter`
on Enter (`doEnter()`) while `blur` continues to raise only `onchange`; everything raises `ontap`.
On `Dialog` and `PopupPanel`, `onClose` stays local (`false` / dismiss updates `open` without
bubbling as `onClose` on backdrop/Escape dismissal) and backdrop/Escape dismissals raise `onDismiss`. Other events
keep Remochi's name: `onToggle`, `onOpenChange`, `onSelect`, `onRowTap`, `onIconTap`,
`onActiveIndexChange`, `onRevealChange`, `onStepChange`, `onCompletedStepsChange`, `onComplete`,
`onThemeChange`, `onPlay` / `onPause` / `onEnded` / `onTimeUpdate`, `onConfirm` / `onCancel` /
`onClose` / `onDismiss` / `onAction` / `onPromptChange`.

**State lives on the component.** Every controllable value is a published property the
control writes back to: `value`, `checked`, `selected`, `expanded`, `open`, `activeIndex`,
`step`, `currentPage`, `theme`. Set it from code and the control follows.

For radios, give peers the same `group` and distinct `value`s. Use `onChange` to
handle a choice from the label, the mark or the keyboard. Set `controlled: true`
when a parent owns the selection. The event requests a change and the owner
sets each peer's `checked` state from the accepted value. A rejected write
leaves the previous choice intact. Classes and attributes go on the label.

Additional Remochi customization props exposed on kinds: `Button.appearance` (`'caps' | 'drop'`),
`Header.customClasses`, `Header.size` (`'header' | 'display'`), `Wizard.step`, `Dialog.tone`
(`'normal' | 'warning' | 'error'`), `FloatingPanel.shape` (`'round' | 'drop'`), `FloatingPanel.fullBleed`, `Avatar.size`
(`'sm' | 'md' | 'lg' | 'xl'`; its initials come from `content`, its icon from children), and `ThemeWrapper.tokens`
(`Record<string, string | number>` for `--mochi-*` custom property overrides). `ThemeWrapper` also
takes `motion` (`'system' | 'full' | 'reduced' | 'off'`), `contrast` (`'system' | 'standard' | 'more'`),
`transparency` (`'system' | 'standard' | 'reduced'`) and `ground` (`'plain' | 'vignette'`).
`RepanelStack` takes `keepPast` and `upcoming`, and raises `onUpcomingOpen`; `Repanel` takes
`hint`, `sequence` (`{ index, label? }`) and `peekLabel`. A panel that is the right peek or the left
sliver is a door: it shows only its `Header` (and, on the right, the hint), so give a panel a
`remochi.Header` to label it. `ViewSelectButton`'s `onSelect` event also
carries `direction` (`'forward' | 'back' | null`), `from` and `to`.

**Renamed so they cannot collide with Duyo:**

| Remochi | Duyo |
| --- | --- |
| `Button.type`, `ViewSelectButton.variant` | `variant` |
| `Repanel.style`, `FloatingPanel.style` | `look` |
| `Dialog.type` | `dialogType` |
| `isOpen` (Dialog, PopupPanel, SlidingMenu, Collapsable) | `open` (`expanded` on Collapsable) |
| `SlidingMenuItem.isActive` | `active` |
| `Toggle.onContent`, `Toggle.offContent` | `labelOn`, `labelOff` (an `on…` property is an event delegate) |
| `Radio.name` | `group` (`name` is the Duyo component's identity) |

**React nodes and refs become Duyo children or component names**, so definitions stay
plain data:

- `RepanelStack`: its children are `remochi.Repanel`s; `next()` / `previous()` move the front panel.
  Its `upcoming` is the name of one of those child panels, which waits as a peek at the right
  edge instead of joining the stack. Opening the peek (tap, drag, `next()` or the ▶ control) shows
  that panel, makes it the front panel, clears `upcoming` and raises `onUpcomingOpen`, where a
  handler can name the next one. The peek is named after the panel's `peekLabel`, else its
  first `remochi.Header`.
- `Wizard`: its children are `remochi.WizardStep`s, whose own children are the step content. A
  step's `onNext` handler that returns `true` holds the wizard on that step.
- `SlidingMenuContentShifter`: `menu: 'nav'` names the `remochi.SlidingMenu` it moves aside
  for, and follows its open state, position and timing. `SlidingMenu` has `toggle()`, and takes
  `title`, `subtitle` and `showCloseButton`; it is a modal sheet that closes on Escape, with
  Escape closing only the topmost overlay.
- `PopupPanel`: `anchor: 'moreButton'` names the component it points at.
- `Dialog` / `PopupPanel` `actions` are `{ label, action?, type? }` and raise `onAction`.
- `Table` takes plain `columns` and `rows` (or `data`).

**Theme.** `createRemochiPack({ theme })` wraps every Duyo tree in Remochi's `ThemeWrapper`
with those props. For theme control from Duyo code, use `createRemochiPack({ theme: false })`
and put a `remochi.ThemeWrapper` at the root of your app: it has `theme`, a read-only
`resolvedTheme`, `toggleTheme()` and `onThemeChange`. `useTheme` and the colour constants
are re-exported for hand-written bindings.

## Remochi notes

Found by building and testing the pack. Checked against remochi 0.7.0; the pack works
around the ones that affect it.

- **`remochi.d.ts` note:** `remochi.d.ts` still declares `Dropdown.searchable`, which the source no
  longer implements.
- **`Wizard` throws with no steps.** It defaults `steps = []` but reads `steps[0].title`.
  The pack draws nothing until a `remochi.WizardStep` exists.
- **`DateInput` reads `value` once.** The pack remounts it when the value changes.
- **`Input` has a fixed width (268px).** `remochi.Input` adds a `width` property (any CSS width;
  `'100%'` fills its column) that overrides it.
- **`RepanelStack` finds panels with `child.type === Repanel`,** so the pack builds real
  `Repanel` elements for it. Inside a stack a panel's `classes` apply; its Duyo `style` does not.
- **`RichText`'s placeholder is never styled or positioned.** `RichText.scss` nests
  `.mochi-richtext-placeholder` inside `.mochi-richtext`, but `RichText.jsx` renders it as a
  sibling before that element, so the rule never matches. It shows as plain text above the
  box. (Found in the sampler, in Edge.)
- `Toggle` is pointer- and keyboard-driven (press and release, Space, Enter, arrows), not
  `click`. `Dialog` stays mounted and hides with `aria-hidden`. `Pagination` buttons are
  named by `aria-label` ("Page 2").

## Testing

`npm test` renders real Remochi in jsdom, with small stubs for canvas, `ResizeObserver` and
pointer capture (`src/__tests__/setup.ts`). A smoke test renders every kind and fails on any
React warning; another fails if Remochi gains a component the pack does not cover. The
sampler (`npm run sampler`) shows every kind in a real browser.
