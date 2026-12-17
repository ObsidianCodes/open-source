---
layout: home

hero:
  name: ngx-codemirror
  text: Angular adapter for CodeMirror 6.
  tagline: CodeMirror's own API, without the friction of native JavaScript in Angular. Configure through DI, read state as signals, render Angular templates inside the editor.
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
    details: Call <code>provideCodeMirror()</code> at the app, route, component or directive level. Settings from each level combine, and the closest one wins.
    link: /guide/configuration
    linkText: Configuration
  - title: Signals in, signals out
    details: Inputs are signals, and so is the editor's state. Read anything with <code>select()</code> or the document with <code>doc()</code>. Light and dark themes follow your app's own signal.
    link: /guide/editor
    linkText: Editor & handle
  - title: Templates inside CodeMirror
    details: Panels, the placeholder, hover tooltips, lint messages, completion info, fold placeholders and diff controls are all ordinary Angular templates.
    link: /guide/hover
    linkText: Hover tooltip
  - title: Native extensions
    details: This isn't an abstraction layer. You pass CodeMirror extensions exactly as their packages export them.
    link: /guide/scope
    linkText: Scope
---

<div class="vp-doc" style="max-width: 1152px; margin: 48px auto 0;">

## One package, split by feature

Everything ships in `@obsidiancodes/ngx-codemirror`. Each feature has its own import path, so your bundle only includes what you use.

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

A small app that puts the pieces together: configuration through DI, a toolbar panel, hover tooltips, a custom search panel and a diff view.

<LiveDemo title="ngx-codemirror playground" description="Loads only when you ask for it, so the page stays fast." />

</div>
