---
description: 'What ngx-codemirror already covers, what has to land before 1.0, and what comes after.'
---

# Roadmap

This page is a snapshot of where `@obsidiancodes/ngx-codemirror` is heading. The project is still before its 1.0 release, so the API can change between versions, but the shape of the library is settled: one package, a root entry for the editor itself, and secondary entry points for each CodeMirror feature that needs Angular content.

Everything here sits inside the boundaries described on the [Scope](/guide/scope) page. This page is only about timing: what's done, what's next, and what's still an open question.

Day-to-day work is tracked in [GitHub issues](https://github.com/ObsidianCodes/open-source/issues). If something you need isn't listed here, opening an issue is the best way to get it on the radar.

## What's already here

Everything below is built and documented in this guide:

- The root entry: the editor component and its handle, `provideCodeMirror()` with `withExtensions()` and `withTheme()`, light and dark theme mode, and the template sockets for panels, the placeholder and hover tooltips (including your own hover source).
- [Forms](/guide/forms), with support for signal forms and `[(value)]` binding.
- [Unified diff](/guide/diff), with chunk controls to accept or reject changes.
- [Split diff](/guide/diff), with wrappers for each side and a revert control.
- A [search panel](/guide/search) you can build from Angular templates.
- Templates for [lint messages](/guide/lint).
- Templates for the [autocomplete](/guide/autocomplete) info box and row content.
- Templates for [fold placeholders](/guide/folding) and unfolding.
- [Localization](/guide/i18n) of CodeMirror's own phrases, either fixed at build time or loaded at runtime from your translation library.

## Before 1.0

A few things still need to happen before we call the API stable:

- **Tailwind v4 themes.** We want to confirm that Tailwind v4 emits the CSS variables that CodeMirror themes reference only from TypeScript, so those themes work out of the box in Tailwind projects ([#7](https://github.com/ObsidianCodes/open-source/issues/7)).
- **Documentation.** This site is part of that work. The next step is a runnable StackBlitz example for each feature, embedded right in its page ([#26](https://github.com/ObsidianCodes/open-source/issues/26)).
- **Tests.** Broader test coverage across the root entry and every secondary entry point.

## Under consideration

These ideas are on the table, but none of them is a goal for 1.0. They'll be picked up only once there's a clear use case and a design that fits the library's scope.

- A focus and blur signal on the editor ([#16](https://github.com/ObsidianCodes/open-source/issues/16)). We'd only add this if CodeMirror's native APIs fall short or a real use case shows it's needed.
- Collaborative editing, and how `@codemirror/collab` should fit into the adapter ([#19](https://github.com/ObsidianCodes/open-source/issues/19)).
- A tooltip that follows the text cursor ([#20](https://github.com/ObsidianCodes/open-source/issues/20)).
- Inline widgets, so you can place Angular content inside the text itself ([#21](https://github.com/ObsidianCodes/open-source/issues/21)).
- Your own gutter markers rendered from Angular templates ([#22](https://github.com/ObsidianCodes/open-source/issues/22)).

## After 1.0

- A `ControlValueAccessor`, so the editor works with reactive and template-driven forms as well as signal forms ([#17](https://github.com/ObsidianCodes/open-source/issues/17)). This is low priority, since signal forms already cover most cases.
