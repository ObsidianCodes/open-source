---
description: 'provideCodeMirror, injector levels, withExtensions, tokens, withTheme and theme mode.'
---

# Configuration

`provideCodeMirror(config, ...features)` takes plain values first, then `with*()` features:

```ts
provideCodeMirror(
  { tabSize: 2 },
  withExtensions([history(), keymap.of(defaultKeymap)]),
  withTheme({ light: myLight, dark: oneDark }),
)
```

Passing the same feature twice in one call throws an error in dev mode.

## Levels

Call it in any `providers` array: application, route, component or directive. It applies to every editor below.

```ts
// app.config.ts: every editor
provideCodeMirror({ tabSize: 2 }, withExtensions([history()]))

// a component: only its own editors.
// tabSize is 4 here, and history() is still on.
@Component({
  providers: [provideCodeMirror({ tabSize: 4 }, withExtensions([lineNumbers()]))],
})
```

Levels combine like this:

| Part | Effect on the parent level |
| --- | --- |
| Values (`{ tabSize }` and so on) | Merged key by key. The closest level wins. |
| `withExtensions` | Added ahead of the parent's extensions. |
| `withTheme`, `withHoverSource`, `withUnifiedDiff`, `withSplitDiff` | Replaces the parent's. |
| `withPhrases`, `withPhraseFactory` | Merged key by key. The closest level wins. |

## Values

Keys you leave out use CodeMirror's default.

| Key | Type | What it does |
| --- | --- | --- |
| `tabSize` | `number` | Width of a tab, in spaces. |
| `lineSeparator` | `string` | The only string treated as a line break. By default, any line break is read and `\n` is written. |
| `allowMultipleSelections` | `boolean` | Allows several cursors. Add `drawSelection()` to see them. |

## `withExtensions`

Takes CodeMirror extensions as their packages export them. When two compete, the first one wins.

```ts
withExtensions([lineNumbers(), history(), keymap.of([...defaultKeymap, ...historyKeymap])])
```

### Tokens instead of extensions

List an `InjectionToken` instead of the extension when it needs to inject services, or when a lower level should be able to replace it.

```ts
export const LINT = new InjectionToken<Extension>('LINT', {
  factory: () => {
    const rules = inject(LintRules);
    return linter((view) => rules.check(view));
  },
});

provideCodeMirror({}, withExtensions([history(), LINT]))
```

Each editor resolves the token from its own injector, so a component can replace or remove the extension:

```ts
// replace it
providers: [
  {
    provide: LINT,
    useFactory: () => {
      const rules = inject(StrictRules);
      return linter((view) => rules.check(view));
    },
  },
]

// remove it
providers: [{ provide: LINT, useValue: [] }]
```

A token can also hold a `Signal<Extension>`. When the signal changes, the editor updates in place and the other extensions keep their state.

### "Config merge conflict"

CodeMirror throws this error when the same extension is configured twice with different options, for example `autocompletion({...})` at two levels. To fix it, list the extension once as a token, and provide that token again where the options differ.

## `withTheme`

Takes one theme extension per mode. A mode without a theme uses CodeMirror's default look.

```ts
import { oneDark } from '@codemirror/theme-one-dark';

withTheme({ light: myLightTheme, dark: oneDark })
```

### Theme mode

`CODE_MIRROR_THEME_MODE` holds the active mode as a signal. The default is always `'light'`, so provide your app's own signal:

```ts
@Injectable({ providedIn: 'root' })
export class AppTheme {
  readonly mode = signal<CodeMirrorThemeMode>('light');
}

// app.config.ts
{ provide: CODE_MIRROR_THEME_MODE, useFactory: () => inject(AppTheme).mode }
```

When it changes, editors swap themes in place.

<Example title="Light / dark theme switch" app="basics" example="theme-switch" />

## Other features

| Feature | Entry point | Guide |
| --- | --- | --- |
| `withHoverSource` | root | [Hover tooltip](/guide/hover) |
| `withUnifiedDiff` | `/diff/unified` | [Diff](/guide/diff#unified) |
| `withSplitDiff` | `/diff/split` | [Diff](/guide/diff#split) |
| `withPhrases`, `withPhraseFactory` | `/i18n` | [Localization](/guide/i18n) |

## Extension order

Each editor's extensions are ordered like this, and the first one wins:

1. Extensions added by directives and components on or inside the editor.
2. Your `withExtensions` items, closest level first.
3. The theme.
4. Plain values such as `tabSize`.
5. Two the library always adds: Angular's `CSP_NONCE`, if you provide one, and a handler that sends CodeMirror's errors to Angular's `ErrorHandler`.
