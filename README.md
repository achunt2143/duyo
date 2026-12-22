# Duyo

**A modern, Enyo-style component framework.**

[![Release](https://img.shields.io/github/v/release/achunt2143/duyo)](https://github.com/achunt2143/duyo/releases/latest)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

Duyo is a replacement for EnyoJS built for today's tooling. It keeps what made Enyo on HP webOS (and Enyo before 2.6) good: kinds, component ownership, named children (`this.$.name`), published properties, events that bubble to the owner, and the Fittable layout model. The legacy runtime underneath is gone, replaced by TypeScript.

![The Duyo Designer editing a view: file list and component outline on the left, the live canvas in the middle, the inspector on the right.](docs/images/designer-design.png)

## What you get

- **A TypeScript runtime.** Kinds are resolved as data, not prototype chains, with owner and parent trees, published properties, lifecycle, event bubbling, an action registry and Fittable layout. Definitions can be plain JSON.
- **Pluggable kind packs.** The runtime knows no particular design system. A pack supplies kinds and how to draw them, as Onyx and Mochi did for Enyo, and `adapt()` turns any React component into a kind.
- **[Onyx](packages/onyx) as a pack too.** The Enyo 2 theme, ported: 56 `onyx.*` kinds (including webOS's rounded `RowGroup`, `Header`, sliding panes, dialogs and toasters) with Onyx's look, as `@duyojs/duyo/onyx`. It shares an app with Remochi without knowing it.
- **[Remochi](https://www.npmjs.com/package/remochi) as the first-party pack.** Every Remochi component is a `remochi.*` kind (`@duyojs/duyo/remochi`): the webOS look, panels, menus and popups, on React.
- **Views.** A screen's *design* lives in a `.view.json` that people, tools and AI can edit; its *behaviour* lives in a code-behind. Generated types check the two against each other.
- **A visual designer**, in the spirit of Ares: edit views on a live canvas, write their code, run them, and push the result to GitHub.

## A kind, as in Enyo

If you know Enyo, this is already familiar.

```js
import { kind } from '@duyojs/duyo';

kind({
  name: 'App.Counter',
  kind: 'duyo.Control',
  published: { step: 1, value: 0 },
  events: { onChange: '' },
  components: [
    { name: 'count' },
    { name: 'inc', kind: 'duyo.Button', content: '+', ontap: 'increment' },
  ],
  create() {
    this.inherited(arguments);
    this.valueChanged();
  },
  valueChanged() {
    this.$.count.setContent(String(this.value));
  },
  increment() {
    this.setValue(this.value + this.step);
    this.doChange({ value: this.value });
  },
});
```

The API follows Enyo's closely so that Enyo knowledge carries over; [docs/enyo-alignment.md](docs/enyo-alignment.md) lists what maps directly and what deliberately differs.

## A view: design as data, behaviour as code

For a screen, split the kind in two. `Buttons.view.json` is the design, plain data with no code:

```json
{
  "name": "App.Buttons",
  "kind": "duyo.FittableRows",
  "gap": "md",
  "components": [
    { "kind": "remochi.Toggle", "name": "wifi", "onChange": "switched" },
    { "kind": "remochi.Button", "content": "Flip from code", "ontap": "flipFromCode" }
  ]
}
```

`Buttons.ts` is the behaviour. Handler names come from the spec, and `this.$.wifi` is typed from it:

```ts
import { view } from '@duyojs/duyo';
import spec from './Buttons.view.json';
import type { CodeBehind } from './Buttons.view.gen.js';

export default view(spec, {
  switched(sender, event) {
    console.log(`${sender.name} = ${event.value}`);
  },
  flipFromCode() {
    this.$.wifi.setValue(!this.$.wifi.value); // a boolean, from remochi.Toggle
  },
} satisfies CodeBehind);
```

Rename a handler in the spec and forget the code, or misspell `this.$.wifi`, and TypeScript says so (enable `"resolveJsonModule": true` in `tsconfig.json` for `*.view.json` imports). Under React `StrictMode`, `rendered()` runs twice in development — attach external subscriptions or timers in `create()` and clean them up via `this.onDestroy()`, and use `this.inherited(...args)` when ESLint enforces `prefer-rest-params`. Specs can also arrive at run time, under allow-lists, so a server can send a screen as data. See [docs/views.md](docs/views.md).

Put it on screen with a pack:

```ts
import '@duyojs/duyo/remochi/css';
import { createRuntime, defaultKindRegistry } from '@duyojs/duyo';
import { basePack, createRenderer, installPack, renderInto } from '@duyojs/duyo/react';
import { remochiPack } from '@duyojs/duyo/remochi';

const packs = [basePack, remochiPack];
for (const pack of packs) installPack(defaultKindRegistry, pack);

import './Buttons.js'; // registers App.Buttons

renderInto(createRuntime().create({ kind: 'App.Buttons' }), createRenderer(packs), document.getElementById('root')!);
```

## The Designer

`npm run designer` opens a visual editor for views. It is itself a Duyo app, built from Remochi components.

![The same view in a phone-sized frame, with the palette of every registered kind open.](docs/images/designer-device.png)

*Design:* drag any registered kind from the palette onto the canvas or the outline, try the view at phone, tablet or desktop sizes, and edit properties in an inspector generated from each kind's own declarations.

![The view's code-behind in the editor beside its design.](docs/images/designer-code.png)

*Code:* the code-behind is one click away, and the arrow beside an event writes its handler for you.

![The view running with its real code-behind: the toggle and checkbox were flipped by the Flip button.](docs/images/designer-run.png)

*Run:* the view runs with its real behaviour, in the same device frames.

It also manages projects: a file manager, a folder browser, **cloning from your GitHub repositories**, committing, pushing and opening pull requests through the git you already have, and importing or downloading a project as a **zip**. Details, and how it compares with Ares: [apps/designer](apps/designer/README.md).

## What is in `@duyojs/duyo`

One npm package, `@duyojs/duyo`, holds all of it. In this repository each library is a workspace of its own (named `@duyo/…`,
and private) and the apps use them that way; in an app of yours they are imports from `@duyojs/duyo`:

| Import | Library | |
| --- | --- | --- |
| `@duyojs/duyo` | [`packages/core`](packages/core) | Kinds, components, ownership, published properties, events, inheritance. No DOM, no React. |
| `@duyojs/duyo/layout` | [`packages/layout`](packages/layout) | `FittableRows` / `FittableColumns` as a pure resolver plus kind definitions. |
| `@duyojs/duyo/react` | [`packages/react`](packages/react) | Kind-pack interface, `adapt()` for porting any React component library, `RuntimeView` / `renderInto`, and a plain-DOM base pack. |
| `@duyojs/duyo/remochi` | [`packages/remochi`](packages/remochi) | An optional pack: every Remochi component as a `remochi.*` kind, with typed properties. Built with the same public API anyone can use. |
| `@duyojs/duyo/onyx` | [`packages/onyx`](packages/onyx) | An optional pack: the Onyx theme from Enyo 2 as 56 `onyx.*` kinds, its LESS ported to CSS with `--onyx-*` variables. |
| `@duyojs/duyo/views` | [`packages/views`](packages/views) | Views: validation, generated types, the `duyo-views` CLI, a Vite plugin (`@duyojs/duyo/views/vite`), a guarded loader for run-time specs (`@duyojs/duyo/views/load`). |

The package is assembled from them (`packages/duyo`, `npm run assemble -w @duyojs/duyo`), and installing it brings no other dependency:
React and React DOM are peers, and Remochi and Vite are optional peers for `@duyojs/duyo/remochi` and `@duyojs/duyo/views/vite`.

| App | |
| --- | --- |
| [Designer](apps/designer) | `npm run designer`: the visual editor, at <http://localhost:5191>. |
| [Sampler](apps/sampler) | `npm run sampler`: every `remochi.*` kind in dark and light, at <http://localhost:5190>. Two sections are written as views. |

## Getting started

```bash
npm install @duyojs/duyo react react-dom
npm install remochi          # only if you use @duyojs/duyo/remochi
```

Requirements: Node 18 or later, and React 18 or 19. Duyo ships TypeScript and JSX source, so use a TypeScript-aware bundler such as Vite; nothing needs configuring.

To work on Duyo itself, or to try the sampler and the designer:

```bash
git clone https://github.com/achunt2143/duyo.git
cd duyo
npm install
npm run sampler     # every remochi.* and onyx.* kind
npm run designer    # the visual designer
```

To add your own UI library, see [docs/writing-a-pack.md](docs/writing-a-pack.md). Not built yet: a project scaffolder on the new runtime.

## Documentation

| | |
| --- | --- |
| [docs/views.md](docs/views.md) | Views, typed kinds, run-time specs and the designer. |
| [Designing with Remochi](docs/designing-with-remochi.md) | Typography, navigation, action labels and preview checks. |
| [docs/writing-a-pack.md](docs/writing-a-pack.md) | Bring your own UI library. |
| [docs/enyo-alignment.md](docs/enyo-alignment.md) | What maps from Enyo, and what differs. |
| [packages/remochi](packages/remochi/README.md) | The Remochi pack: every kind, the renamed properties, and known Remochi issues. |
| [packages/onyx](packages/onyx/README.md) | The Onyx pack: every kind, where it differs from Enyo's Onyx, and theming. |
| [CHANGELOG.md](CHANGELOG.md) | Release notes. |

## Repository

```
duyo/
├── CHANGELOG.md        # release notes
├── docs/               # guides, and docs/images for the screenshots
├── packages/
│   ├── core/           # kinds, components, events
│   ├── layout/         # Fittable layout
│   ├── react/          # React host, kind packs, adapt()
│   ├── remochi/        # the pack over Remochi
│   ├── onyx/           # the Onyx theme as a pack
│   ├── duyo/           # the package that is published: assembled from the libraries above
│   ├── views/          # .view.json specs + code-behind: validation, types, CLI, Vite plugin
│   ├── runtime/        # ARCHIVED: vendored Enyo 2.7 + Rollup build
│   ├── vite-plugin/    # ARCHIVED: injects the Enyo bundle as a classic script
│   └── create-duyo/    # ARCHIVED: scaffolder for the above
└── apps/
    ├── designer/       # the visual designer
    ├── sampler/        # every remochi kind, two sections written as views
    └── example/        # ARCHIVED: smoke test for the archived packages
```

## Earlier work

The first iteration vendored Enyo itself (1.0, then 2.7) behind a Vite plugin. It is **archived** and not part of 1.0:

| Tag | What it is |
| --- | --- |
| `archive/enyo-1.0` | Enyo 1.0 (HP webOS 3.0.5) as `packages/runtime`, the original `main` |
| `archive/enyo-2.7-runtime` | Vendored Enyo 2.7, Rollup bundle, `@duyo/vite-plugin`, `create-duyo`, example app |

The 2.7 iteration does not work as shipped (the built bundle never exposes `enyo.kind`), and Enyo 2.6+ dropped the pieces Duyo is modelled on, so it is not being repaired. The `runtime`, `vite-plugin` and `create-duyo` packages and `apps/example` belong to it.

## Attribution

Duyo's programming model and vocabulary come from Enyo (Palm, HP and the Enyo team), released under Apache-2.0. Duyo's own code is written fresh rather than copied from Enyo. The Enyo source in this repo is the vendored copy in `packages/runtime`, and `packages/onyx`, which ports the stylesheets and images of Onyx (below).

`packages/runtime` contains the **Enyo JavaScript framework**, originally developed by Palm, Inc. and HP and released under the Apache License, Version 2.0 (see [`packages/runtime/LICENSE-2.0.txt`](packages/runtime/LICENSE-2.0.txt)). Original sources: [enyojs/enyo](https://github.com/enyojs/enyo), [enyojs/enyo-1.0](https://github.com/enyojs/enyo-1.0).

`packages/onyx` is a port of **Onyx**, the Enyo 2 theme ([enyojs/onyx](https://github.com/enyojs/onyx) 2.7.0, Apache-2.0). Its stylesheets are translated from LESS to CSS and its images are used unchanged; see [`packages/onyx/NOTICE`](packages/onyx/NOTICE).

## License

Duyo's own code is licensed under the **Apache License, Version 2.0**.

```
Copyright 2026 achunt2143

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
