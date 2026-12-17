---
description: 'What ngx-codemirror already covers, what has to land before 1.0, and what may come after.'
---

# Roadmap

The library is usable today, but the API can still change between versions until 1.0. Work is tracked in [GitHub issues](https://github.com/ObsidianCodes/open-source/issues). If something you need is missing, open one.

## Available now

Everything in this guide: the editor and its configuration, themes, panels, placeholder, hover tooltips, signal forms, unified and split diffs, search panel, lint messages, completion templates, fold placeholders and localization.

## Before 1.0

- Finish the documentation ([#24](https://github.com/ObsidianCodes/open-source/issues/24)).
- Broader test coverage for every entry point.

## Under consideration

None of these is planned for 1.0. Each one needs a clear use case first.

- Tailwind v4: check that it emits CSS variables used only in TypeScript themes ([#7](https://github.com/ObsidianCodes/open-source/issues/7)).
- A focus and blur signal ([#16](https://github.com/ObsidianCodes/open-source/issues/16)).
- Collaborative editing with `@codemirror/collab` ([#19](https://github.com/ObsidianCodes/open-source/issues/19)).
- A tooltip at the text cursor ([#20](https://github.com/ObsidianCodes/open-source/issues/20)).
- Inline widgets: Angular content inside the text ([#21](https://github.com/ObsidianCodes/open-source/issues/21)).
- Gutter markers from Angular templates ([#22](https://github.com/ObsidianCodes/open-source/issues/22)).

## After 1.0

- A `ControlValueAccessor` for reactive and template-driven forms ([#17](https://github.com/ObsidianCodes/open-source/issues/17)). Low priority, since signal forms already work.
