---
description: 'provideCodeMirror, injector levels, withExtensions, tokens, withTheme and theme mode.'
---

# Configuration

All configuration goes through one function, `provideCodeMirror(config, ...features)`. The first argument holds plain values. Everything else is passed as a `with*()` feature.

```ts
provideCodeMirror(
  { tabSize: 2 },                              // plain values
  withExtensions([history(), keymap.of(defaultKeymap)]),
  withTheme({ light: myLight, dark: oneDark }),
)
```

Passing the same feature twice in one call throws an error in dev mode.

## Levels

`provideCodeMirror()` can go in any `providers` array: the application config, a route, a component or a directive. It applies to every editor below that point.

When several levels provide configuration, it all combines, and where two levels disagree, the closer one wins.

```ts
// app.config.ts: applies to every editor
provideCodeMirror({ tabSize: 2 }, withExtensions([history()]))

// a component: applies to its own editors only.
// tabSize is 4 here, and history() is still on.
@Component({
  providers: [provideCodeMirror({ tabSize: 4 }, withExtensions([lineNumbers()]))],
})
```

Here's how each part combines with the level above it:

| Part | Combined with the parent level by |
| --- | --- |
| Values (`{ tabSize }` and so on) | Merging key by key, with this level's values taking precedence |
| `withExtensions` | Adding this level's extensions ahead of the parent's |
| `withTheme` | Replacing the parent's theme |
| Other `with*()` features | Described on each feature's page |

## Values

The first argument is a `CodeMirrorConfig`. Any key you leave out falls back to CodeMirror's default.

| Key | Type | What it does |
| --- | --- | --- |
| `tabSize` | `number` | Width of a tab, in spaces. |
| `lineSeparator` | `string` | The only string treated as a line break. When it's unset, any line break is accepted on input and `\n` is used on output. |
| `allowMultipleSelections` | `boolean` | Allows several cursors at once. You also need `drawSelection()` for them to be visible. |

## `withExtensions`

Takes CodeMirror extensions exactly as their packages provide them. When two extensions compete, the one listed first wins, following CodeMirror's own precedence rules.

```ts
withExtensions([lineNumbers(), history(), keymap.of([...defaultKeymap, ...historyKeymap])])
```

### Tokens instead of extensions

Some extensions can't simply be created up front. List an `InjectionToken` in their place when the extension:

- needs to inject services, or
- has to be swapped out at a level further down.

```ts
export const LINT = new InjectionToken<Extension>('LINT', {
  factory: () => {
    const rules = inject(LintRules);
    return linter((view) => rules.check(view));
  },
});

provideCodeMirror({}, withExtensions([history(), LINT]))
```

The token is resolved from each editor's own injector, so the closest provider wins. That means a component further down can replace the extension, or turn it off altogether:

```ts
// a component further down: replace it
providers: [{ provide: LINT, useFactory: () => linter(inject(StrictRules).check) }]

// or remove it
providers: [{ provide: LINT, useValue: [] }]
```

A token can also hold a `Signal<Extension>`. When the signal changes, the editor reconfigures in place, and extensions that didn't change keep their state.

### "Config merge conflict"

If the same extension is configured twice with different options (for example `autocompletion({...})` at two levels), CodeMirror throws a "Config merge conflict" error. ngx-codemirror adds a hint to that message explaining the fix: list the extension once, as a token, and provide the token again wherever the options need to be different.

## `withTheme`

Takes one theme extension per mode. If you leave a mode out, editors in that mode use CodeMirror's default look.

```ts
import { oneDark } from '@codemirror/theme-one-dark';

withTheme({ light: myLightTheme, dark: oneDark })
```

### Theme mode

The active mode comes from `CODE_MIRROR_THEME_MODE`, a `Signal<'light' | 'dark'>`. Out of the box it's always `'light'`. Your app is the one that knows which mode it's in, so provide your own signal and every editor will follow it:

```ts
@Injectable({ providedIn: 'root' })
export class AppTheme {
  readonly mode = signal<CodeMirrorThemeMode>('light');
}

// app.config.ts
{ provide: CODE_MIRROR_THEME_MODE, useFactory: () => inject(AppTheme).mode }
```

When the mode changes, the theme is swapped in place and `EditorView.darkTheme` is updated to match.

<Example title="Light / dark theme switch" app="basics" example="theme-switch" />

## Other features

The secondary entry points add more features. They work the same way: you pass them to `provideCodeMirror()`.

| Feature | Entry point | Guide |
| --- | --- | --- |
| `withHoverSource` | root | [Hover tooltip](/guide/hover) |
| `withUnifiedDiff` | `/diff/unified` | [Diff](/guide/diff#unified) |
| `withSplitDiff` | `/diff/split` | [Diff](/guide/diff#split) |
| `withPhrases`, `withPhraseFactory` | `/i18n` | [Localization](/guide/i18n) |

## Added automatically

After your own extensions, every editor also gets:

- the CSP nonce from Angular's `CSP_NONCE`, if you provide one, and
- an error handler that forwards CodeMirror's errors to Angular's `ErrorHandler`.

## Extension order

When extensions compete, the first one wins. For each editor, they're ordered like this:

1. Extensions the editor adds for itself, through directives and sockets placed inside it.
2. Your `withExtensions` items, starting with the closest level.
3. The theme.
4. Plain values such as `tabSize`.
5. The CSP nonce and the error handler.
