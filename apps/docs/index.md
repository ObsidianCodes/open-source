---
layout: home

hero:
  name: ngx-codemirror
  text: Angular adapter for CodeMirror 6.
  tagline: Configure editors through dependency injection, read their state as signals, and use Angular templates for panels, tooltips and diff controls.
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: Introduction
      link: /guide/introduction
    - theme: alt
      text: API
      link: /api/core

features:
  - title: Configuration through DI
    details: Call <code>provideCodeMirror()</code> for the whole app, a route or a single component. Levels combine, and the closest one wins.
    link: /guide/configuration
    linkText: Configuration
  - title: State as signals
    details: Read the document with <code>doc()</code> and any other state with <code>select()</code>. Light and dark themes follow your app's own signal.
    link: /guide/editor
    linkText: Editor & handle
  - title: Templates for CodeMirror's UI
    details: Use your own markup for panels, the placeholder, hover tooltips, lint messages, completion info, fold placeholders, the search panel and diff controls.
    link: /guide/hover
    linkText: Hover tooltip
  - title: Native extensions
    details: Use any CodeMirror extension, exactly as its package exports it.
    link: /guide/scope
    linkText: Scope
---

<div class="vp-doc" style="max-width: 1152px; margin: 48px auto 0;">

## One package, split by feature

Each feature has its own import path, so your bundle only includes what you use.

| Import path | Covers | Guide |
| --- | --- | --- |
| `@obsidiancodes/ngx-codemirror` | The editor, configuration, panels, placeholder and hover tooltip | [Getting started](/guide/getting-started) |
| `…/forms` | Using the editor as a signal forms control | [Forms](/guide/forms) |
| `…/diff/unified` | Showing a diff inside a single editor | [Diff](/guide/diff#unified) |
| `…/diff/split` | Showing a diff in two editors, side by side | [Diff](/guide/diff#split) |
| `…/search` | Building your own search panel | [Search panel](/guide/search) |
| `…/lint` | Your own template for lint messages | [Lint messages](/guide/lint) |
| `…/autocomplete` | The completion info box and extra content in completion rows | [Autocomplete](/guide/autocomplete) |
| `…/language` | Your own fold placeholder | [Folding](/guide/folding) |
| `…/i18n` | Translating CodeMirror's built-in text | [Localization](/guide/i18n) |

## See it in action

The tooltips, lint messages, fold placeholders, completion info and search panel in this editor are Angular templates.

<LiveDemo title="ngx-codemirror playground" />

</div>
