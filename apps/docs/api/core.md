---
description: 'Root entry: provideCodeMirror, withExtensions, withTheme, withHoverSource, NgxCodeMirrorEditor, the CodeMirrorEditor handle, panels, placeholder and hover tooltip.'
---

# `@obsidiancodes/ngx-codemirror`

The root entry point. For a walkthrough, see [Getting started](/guide/getting-started).

## Config

### `provideCodeMirror`

```ts
function provideCodeMirror(
  config?: CodeMirrorConfig,
  ...features: readonly CodeMirrorFeature[]
): Provider[];
```

Configures every editor below the injector it's provided in. Configuration from different levels combines, and the closest level wins. Passing the same feature twice throws in dev mode. See the [configuration guide](/guide/configuration).

### `CodeMirrorConfig`

```ts
interface CodeMirrorConfig {
  readonly tabSize?: number;
  readonly lineSeparator?: string;
  readonly allowMultipleSelections?: boolean;
}
```

Merged key by key over the parent level's values. Keys set to `undefined` are ignored.

### `withExtensions`

```ts
function withExtensions(extensions: readonly CodeMirrorExtensionItem[]): CodeMirrorFeature;

type CodeMirrorExtensionItem =
  | Extension
  | InjectionToken<Extension>
  | InjectionToken<Signal<Extension>>;
```

Added ahead of the parent level's extensions, and the first one listed wins. Tokens are resolved from each editor's injector.

### `withTheme`

```ts
function withTheme(theme: CodeMirrorTheme): CodeMirrorFeature;

interface CodeMirrorTheme {
  readonly light?: Extension;
  readonly dark?: Extension;
}
```

Replaces the parent level's theme.

### `CODE_MIRROR_THEME_MODE`

```ts
const CODE_MIRROR_THEME_MODE: InjectionToken<Signal<CodeMirrorThemeMode>>;
type CodeMirrorThemeMode = 'light' | 'dark';
```

Defaults to a constant `'light'`.

### `withHoverSource`

```ts
function withHoverSource<T>(
  factory: () => CodeMirrorHoverSource<T>['hoverAt'],
): CodeMirrorFeature;
```

`factory` runs once, in an injection context. See [Your own source](/guide/hover#your-own-source).

### `CodeMirrorFeature`

An opaque value. The `with*()` functions create it, and you pass it to `provideCodeMirror()`.

## Editor

### `NgxCodeMirrorEditor`

Selector: `ngx-code-mirror-editor`. Exported as `ngxCodeMirror`.

| Input | Type | Default |
| --- | --- | --- |
| `doc` | `string \| Text` | `''` |
| `readonly` | `boolean` | `false` |
| `aria-label` | `string` | |
| `aria-labelledby` | `string` | |

See the [editor guide](/guide/editor).

### `CodeMirrorEditor`

```ts
interface CodeMirrorEditor {
  getText(): string;
  open(doc: string | Text): void;
  setDoc(doc: string | Text): void;
  run(command: Command): boolean;
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void;
  readonly doc: Signal<Text | undefined>;
  select<T>(
    fn: (state: EditorState) => T,
    options?: { equal?: (a: T, b: T) => boolean },
  ): Signal<T | undefined>;
  readonly view: Signal<EditorView | null>;
  extension(extension: Extension | (() => Extension)): void;
}
```

See [The handle](/guide/editor#the-handle-codemirroreditor) in the editor guide.

### `CODE_MIRROR_EDITOR`

```ts
const CODE_MIRROR_EDITOR: InjectionToken<CodeMirrorEditor>;
```

Resolves to the closest editor.

## Sockets

| Export | Selector | Inputs |
| --- | --- | --- |
| `NgxCodeMirrorPanel` | `ngx-code-mirror-panel` | `top: boolean` |
| `NgxCodeMirrorPanelHeader` | `ngx-code-mirror-panel-header` | |
| `NgxCodeMirrorPanelContent` | `ngx-code-mirror-panel-content` | |
| `NgxCodeMirrorPanelFooter` | `ngx-code-mirror-panel-footer` | |
| `NgxCodeMirrorPlaceholder` | `ngx-code-mirror-placeholder` | |
| `NgxCodeMirrorHoverTooltipDirective` | `ng-template[ngxCodeMirrorHoverTooltip]` | `hoverTime?: number`, `hideOnChange: boolean` |

See the [panels guide](/guide/panels) and the [hover guide](/guide/hover).

## Hover types

```ts
interface CodeMirrorHoverSource<T = unknown> {
  hoverAt(
    view: EditorView,
    pos: number,
    side: -1 | 1,
  ): CodeMirrorHover<T> | null | Promise<CodeMirrorHover<T> | null>;
}

interface CodeMirrorHover<T> {
  readonly pos: number;
  readonly end?: number;
  readonly above?: boolean;
  readonly data: T;
}

interface CodeMirrorHoveredWord {
  readonly text: string;
  readonly from: number;
  readonly to: number;
}

const CODE_MIRROR_HOVER_SOURCE: InjectionToken<CodeMirrorHoverSource>;
```

By default, `CODE_MIRROR_HOVER_SOURCE` returns the word under the pointer as a `CodeMirrorHoveredWord`.
