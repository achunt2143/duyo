# Changelog

## 1.4.0 — 2026-12-21

Release of `@duyojs/duyo` for Remochi 0.7 (`remochi@^0.7.0`): eight new kinds in the Remochi pack, accessible names on
the controls themselves, and Header children. See the repository
[CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md) for full details.

## 1.3.0 — 2026-12-01

Release of `@duyojs/duyo` for the Onyx pack (`@duyojs/duyo/onyx`): every Onyx and webOS image is now drawn in
CSS and SVG (the pack ships no image files), the webOS toaster dialog can be narrower than the screen
(`--onyx-dialog-max-width`), and fixes to popup fonts, close animations, SlidingPane drags and layout under a
page-wide `box-sizing` reset. See the repository [CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md) for full details.

## 1.2.0 — 2026-11-24

- Version bump for Duyo `1.2.0` (`remochi@^0.6.0`).

## 1.1.3 — 2026-11-15

Patch release of `@duyojs/duyo` updating the `remochi` optional peer dependency to `^0.5.1` and exposing `remochi.Dialog.tone` (`'normal' | 'warning' | 'error'`) in `@duyojs/duyo/remochi` with regenerated `kinds.gen.ts` types. See the repository [CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md) for full details.

## 1.1.2 — 2026-11-12

Patch release republishing `@duyojs/duyo` from the `packages/duyo` workspace (`npm publish -w @duyojs/duyo`) with the assembled `lib/` entry points, `exports` map, and `duyo-views` CLI binary (`1.1.1` was accidentally published from the monorepo root without `-w`). See the repository [CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md) for full details.

## 1.1.1 — 2026-11-12

Patch release rolling up fixes across core, React host, views, and the Remochi/Onyx packs, and updating the `remochi` optional peer dependency to `^0.5.0`. See the repository [CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md) for full details.

## 1.1.0

First release as one package: `@duyojs/duyo`. It holds what were the libraries of this repository, now its imports:
`@duyojs/duyo` (the core), `@duyojs/duyo/layout`, `@duyojs/duyo/react`, `@duyojs/duyo/views` (with `spec`, `load` and `vite`), `@duyojs/duyo/remochi`
and `@duyojs/duyo/onyx` (each with `/css`), and the `duyo-views` command. Installing it brings no dependencies; React and
React DOM are peers, and Remochi and Vite are optional peers, needed only for `@duyojs/duyo/remochi` and `@duyojs/duyo/views/vite`.

What is new in 1.1.0 is the Onyx pack. The rest is the 1.0.0 libraries, with these fixes:

- The packages work in an app that has not turned on the automatic JSX runtime: each `.tsx` file says it uses it.
- The generated kind types no longer import what they do not use, so the package compiles under `noUnusedLocals`.

See the repository's [CHANGELOG.md](https://github.com/achunt2143/duyo/blob/main/CHANGELOG.md) for everything in 1.1.0.
