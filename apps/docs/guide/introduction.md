---
description: 'What ngx-codemirror is, how to install it, its peer dependencies and entry points.'
---

# Introduction

`@obsidiancodes/ngx-codemirror` brings CodeMirror 6 to Angular. It takes care of the parts that are awkward to wire up by hand:

- You configure editors through Angular's dependency injection with `provideCodeMirror()`, at whichever injector level makes sense.
- Editor state is exposed as signals.
- Wherever CodeMirror expects a DOM element (panels, tooltips, lint messages, completion info, fold placeholders, diff controls), you can give it an Angular template instead.

What it doesn't do is hide CodeMirror from you. Extensions are CodeMirror's own, and you pass them in just as their packages export them. The [Scope](/guide/scope) page explains where that line is drawn.

## Install

Install the package together with CodeMirror's two core packages:

::: code-group

```bash [pnpm]
pnpm add @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view
```

```bash [npm]
npm install @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view
```

```bash [bun]
bun add @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view
```

:::

## Peer dependencies

These are always required:

| Package | Version |
| --- | --- |
| `@angular/core`, `@angular/common` | `^22.2.0` |
| `@codemirror/state` | `^6.7.0` |
| `@codemirror/view` | `^6.44.0` |

The rest are only needed if you use the entry point that depends on them:

| Package | Needed by |
| --- | --- |
| `@angular/forms` | `/forms` |
| `@codemirror/merge` | `/diff/unified`, `/diff/split` |
| `@codemirror/search` | `/search` |
| `@codemirror/lint` | `/lint` |
| `@codemirror/autocomplete` | `/autocomplete` |
| `@codemirror/language` | `/language` |

`/i18n` also relies on `rxjs`, which every Angular app already has.

## Entry points

Here's what each entry point exports:

| Import | Exports |
| --- | --- |
| `@obsidiancodes/ngx-codemirror` | `NgxCodeMirrorEditor`, `provideCodeMirror`, `withExtensions`, `withTheme`, `withHoverSource`, `CODE_MIRROR_EDITOR`, `CODE_MIRROR_THEME_MODE`, panels, placeholder, hover tooltip |
| `…/forms` | `NgxCodeMirrorField` |
| `…/diff/unified` | `NgxCodeMirrorUnifiedDiffEditor`, `withUnifiedDiff`, chunk controls |
| `…/diff/split` | `NgxCodeMirrorSplitDiffEditor`, `withSplitDiff`, side wrappers, revert control |
| `…/search` | `NgxCodeMirrorSearchPanel` and 11 directives for its parts |
| `…/lint` | `NgxCodeMirrorLintMessageDirective` |
| `…/autocomplete` | `NgxCodeMirrorCompletionInfoDirective`, `NgxCodeMirrorCompletionOptionDirective` |
| `…/language` | `NgxCodeMirrorFoldPlaceholderDirective`, `NgxCodeMirrorUnfoldDirective` |
| `…/i18n` | `withPhrases`, `withPhraseFactory` |

The [API reference](/api/core) has the complete list.

## Working with AI

If you use an AI coding agent, install the ngx-codemirror skill so it knows how the library works:

::: code-group

```bash [pnpm]
pnpm dlx skills add obsidiancodes/skills --skill ngx-codemirror
```

```bash [npm]
npx skills add obsidiancodes/skills --skill ngx-codemirror
```

```bash [bun]
bunx skills add obsidiancodes/skills --skill ngx-codemirror
```

:::

[Working with AI](/guide/working-with-ai) covers the alternatives, including docs in a format made for agents.

## Next

Head over to [Getting started](/guide/getting-started) to set up your first editor in three steps.
