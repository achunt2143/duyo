# Changelog

## 1.4.0 — 2026-12-21

- Generated types for a view with no named components pass a strict lint.

## 1.3.0 — 2026-12-01

- Version bump for Duyo `1.3.0`.

## 1.2.0 — 2026-11-24

- Version bump for Duyo `1.2.0` (`remochi@^0.6.0`).

## 1.1.3 — 2026-11-15

- Version bump for Duyo `1.1.3` (`remochi@^0.5.1`).

## 1.1.2 — 2026-11-12

- Version bump for clean `@duyojs/duyo` `1.1.2` workspace release.

## 1.1.1 — 2026-11-12

Part of Duyo 1.1.1, published as the one package `@duyojs/duyo` (see the repository CHANGELOG).

- `handlersOf` now recursively collects delegate names across nested `components` specs.

## 1.1.0 — 2026-11-01

Part of Duyo 1.1.0, published as the one package `@duyojs/duyo` (see the repository CHANGELOG).

- `generateKindTypes` imports only what a generated file uses (it imported `ComponentEvent` into every file, used or not).

## 1.0.0 — 2026-10-29

First release of `@duyo/views`, as part of Duyo 1.0.0.

- `.view.json` design plus code-behind, with generated `.view.gen.ts` types.
- Spec validation with JSON paths (`DUYO_VIEW_001` to `DUYO_VIEW_008`).
- `duyo-views [dir] [--check]` CLI and the `@duyo/views/vite` plugin.
- `generateKindTypes`, `formatSpec`, and the browser-safe `@duyo/views/spec`.
- `loadSpec` (`@duyo/views/load`) for specs that arrive at run time, with trust levels.

The full release notes for every package are in the repository's
[CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md).
