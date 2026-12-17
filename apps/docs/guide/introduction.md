---
description: 'What ngx-codemirror does, how to install it, and its entry points.'
---

# Introduction

`@obsidiancodes/ngx-codemirror` connects CodeMirror 6 to Angular:

- Configure editors through dependency injection with `provideCodeMirror()`.
- Read editor state as signals.
- Use Angular templates for panels, the placeholder, hover tooltips, lint messages, completion info, fold placeholders, the search panel and diff controls.

Extensions, commands and types are still CodeMirror's own. [Scope](/guide/scope) lists what the library handles and what it doesn't.

## Install

::: code-group

```bash [pnpm]
pnpm add @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view @codemirror/commands
```

```bash [npm]
npm install @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view @codemirror/commands
```

```bash [bun]
bun add @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view @codemirror/commands
```

:::

You need Angular 22.2 or newer. `@codemirror/commands` is optional: it has undo history and the default key bindings, which most editors want.

## Entry points

Each feature has its own import path. Some need one more package.

| Import | Exports | Also install |
| --- | --- | --- |
| `@obsidiancodes/ngx-codemirror` | `NgxCodeMirrorEditor`, `provideCodeMirror`, `withExtensions`, `withTheme`, `withHoverSource`, `CODE_MIRROR_EDITOR`, `CODE_MIRROR_THEME_MODE`, panels, placeholder, hover tooltip | |
| `…/forms` | `NgxCodeMirrorField` | `@angular/forms` |
| `…/diff/unified` | `NgxCodeMirrorUnifiedDiffEditor`, `withUnifiedDiff`, chunk controls | `@codemirror/merge` |
| `…/diff/split` | `NgxCodeMirrorSplitDiffEditor`, `withSplitDiff`, side wrappers, revert control | `@codemirror/merge` |
| `…/search` | `NgxCodeMirrorSearchPanel` and the directives for its parts | `@codemirror/search` |
| `…/lint` | `NgxCodeMirrorLintMessageDirective` | `@codemirror/lint` |
| `…/autocomplete` | `NgxCodeMirrorCompletionInfoDirective`, `NgxCodeMirrorCompletionOptionDirective` | `@codemirror/autocomplete` |
| `…/language` | `NgxCodeMirrorFoldPlaceholderDirective`, `NgxCodeMirrorUnfoldDirective` | `@codemirror/language` |
| `…/i18n` | `withPhrases`, `withPhraseFactory` | |

The [API reference](/api/core) has the complete list.

## Working with AI

Install the skill so your coding agent knows the library:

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

[Working with AI](/guide/working-with-ai) has other options, including the docs as plain markdown.

## Next

[Getting started](/guide/getting-started): your first editor in three steps.
