# Root API: `@obsidiancodes/ngx-codemirror`

Status: built, root only (`packages/ngx-codemirror/src`). `✔` = tested. `?` = your call.

Imports: `@angular/core`, `@codemirror/state`, `@codemirror/view`. Nothing else.

## Principles

1. Editor owns its text. App never mirrors it. String built only when asked. Live string: `/forms` only.
2. Extensions = configuration: DI, fixed when editor is created. Not inputs.
3. Input = changes during editor's life.
4. Different kind of editor (plain, unified, split) = different element, `@if` in app. No toggling.
5. Levels merge, nearest first. Same token at two levels: nearest wins. Plain DI.

## Whole picture

```ts
// app.config.ts
providers: [
  provideCodeMirror(
    { tabSize: 2 },
    withExtensions([history(), keymap.of(defaultKeymap), LINT]),
    withTheme({ dark: oneDark }),
  ),
]
```
```html
<ngx-code-mirror-editor [doc]="source()" [readonly]="locked()" #editor="ngxCodeMirror" />
<button (click)="save(editor.getText())">Save</button>
```

## Exports

| Export | Job |
|---|---|
| `NgxCodeMirrorEditor` | component, one `EditorView` |
| `CODE_MIRROR_EDITOR` | token: editor handle, for directives on the element |
| `provideCodeMirror(config, ...features)` | config, per injector level |
| `withExtensions([...])` | native extensions, or tokens of them. Merges with parent's |
| `withTheme({ light, dark })` | theme extension per mode |
| `CODE_MIRROR_THEME_MODE` | token: `Signal<'light' \| 'dark'>` |
| `withHoverSource(factory)` | finds what hover tooltips show. Optional: default = word under the pointer. `factory`: injection context, returns `hoverAt`. Nearest wins |
| `CODE_MIRROR_HOVER_SOURCE` | its token, for a class of your own |
| `NgxCodeMirrorPanel` + header, content, footer; `NgxCodeMirrorHoverTooltipDirective`, `NgxCodeMirrorPlaceholder` | sockets: your UI inside CodeMirror |

`/forms` reuses editor internals: how = decided when building it.

`/i18n`: `withPhrases(map)`, `withPhraseFactory(factory)`. See Config → Phrases.

## 1. Editor

| Input | Type | Change → |
|---|---|---|
| `doc` | `string \| Text` | opens new document |
| `readonly` | `boolean` | `EditorState.readOnly` |
| `aria-label`, `aria-labelledby` | `string` | set on editable element |

No outputs. Host `class` works as on any element.

`[doc]` = starting text, from app (file loaded, HTTP response). In only: typing never writes back. `source()` above = any app signal holding loaded text. Not live text.

### Handle

```ts
interface CodeMirrorEditor {
  getText(): string;                             // builds string, on demand
  open(doc: string | Text): void;                // another document
  setDoc(doc: string | Text): void;              // same document, new text
  run(command: Command): boolean;                // run(undo)
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void;

  readonly doc: Signal<Text | undefined>;        // CodeMirror's tree. No string. Cheap per keystroke
  select<T>(fn: (state: EditorState) => T): Signal<T | undefined>; // e.g. undoDepth(s) > 0
  readonly view: Signal<EditorView | null>;      // raw API, advanced

  extension(value: Extension | (() => Extension)): void; // for directives, in injection context. Function: signals tracked, new result replaces old
}
```

### Documents

| | `[doc]`, `open(doc)` | `setDoc(doc)` |
|---|---|---|
| Means | another file | same file, text changed outside (format, reload) |
| How | new `EditorState` | minimal change |
| Undo | cleared | kept, change itself not undoable |
| Cursor, folds | reset | kept where text is same |

- Loading a file as an edit corrupts it: A edited, B loaded, undo → `"filfile B content"` ✔
- Two files, same text: input doesn't change, undo not cleared. Call `open()`.

## 2. Config

```ts
provideCodeMirror(config, ...features)
```

`config`: values of `@codemirror/state` only: `tabSize`, `lineSeparator`, `allowMultipleSelections`.

### `withExtensions([...])`

Item = native `Extension`, or `InjectionToken` of one (when it needs DI):

```ts
export const LINT = new InjectionToken<Extension>('LINT', {
  factory: () => {
    const rules = inject(LintRules);
    return linter((view) => rules.check(view));
  },
});
```

- Array order = CodeMirror precedence: first wins ✔
- Token looked up from the editor: nearest provider wins. Instance shared by editors under that provider.
- Token may hold `Signal<Extension>`: live, own compartment. For values that change app-wide.

### Phrases: `/i18n` (#18)

```ts
withPhrases(phrases)                                          // fixed: `$localize` build-time, hardcoded
withPhraseFactory(() => map | Signal | Observable | Promise)  // injection context: i18n libs, runtime loads
```

- Adapter normalizes; never picks language. No `LOCALE_ID`, no locale packs, no lib adapters.
- Merge per key: parents < `withPhrases` < `withPhraseFactory`. Both allowed on one level. Async: `{}` until first value → CodeMirror's English.
- → `Signal<Extension>` of `EditorState.phrases.of(...)`: language switch = reconfigure, no rebuild.
- Keys: `CodeMirrorPhraseKey`, types only, read from `@codemirror/*` sources. Recheck on version bump.
- Features add items via `ɵitems`; `provideCodeMirror` makes one `EXTENSION_ITEMS` per level.

### Scopes

Levels merge: child's extensions + parent's. Child's first ✔

Can't detect "same aspect" between two raw extensions: CodeMirror's are opaque. What happens depends on each one ✔

| Same thing at both levels, raw | Result |
|---|---|
| `tabSize`, `readOnly`, `indentUnit`, language | nearest wins |
| keymaps | both kept, nearest tried first |
| linters | both run |
| `history()` | options combined (highest depth) |
| `autocompletion()`, `search()`, `codeFolding()`, `bracketMatching()`, `lineNumbers()` with different options | **throws** `Config merge conflict` |

So: **token = name of the aspect.** Want it replaceable: put a token in the list, not a raw value.

```ts
export const COMPLETION = new InjectionToken<Extension>('COMPLETION', { factory: () => autocompletion() });

// app
provideCodeMirror({}, withExtensions([history(), COMPLETION]))

// child level
provideCodeMirror({}, withExtensions([sql()]))                             // add
{ provide: COMPLETION, useValue: autocompletion({ activateOnTyping: false }) } // replace
{ provide: COMPLETION, useValue: [] }                                      // remove
```

- Add, replace, remove ✔ Nothing re-declared.
- Same token listed at two levels: used once ✔
- Raw vs raw conflict: CodeMirror's error, we add which levels and "use a token".
- `config`: merged key by key, nearest wins. `withTheme()`: nearest wins whole.

### One editor differs from its neighbour

Providers on element, through a directive:

```ts
@Directive({
  selector: '[appSqlEditor]',
  providers: [provideCodeMirror({}, withExtensions([sql()]))],
})
export class SqlEditor {}
```

Depends on data (language per file): directive with own input, live:

```ts
@Directive({ selector: '[appLanguage]' })
export class Language {
  readonly appLanguage = input.required<Extension>();
  constructor() { inject(CODE_MIRROR_EDITOR).extension(this.appLanguage); }
}
```

### Order

Directives' → `withExtensions` / phrases (feature order) → theme → `config` → built-ins.

Built-ins, always on, last so user's wins: `CSP_NONCE` → `EditorView.cspNonce`, `ErrorHandler` → `EditorView.exceptionSink`.

## 3. Theme: root

Why root: plain editor, field, both diffs need it. Why special: changes while editors live.

```ts
withTheme({ light: myLight, dark: oneDark })   // each optional: CodeMirror's default look
```

App owns the mode. We only read it:

```ts
{ provide: CODE_MIRROR_THEME_MODE, useFactory: () => inject(AppTheme).mode }
```

- Not provided: light.
- Mode changes: every editor below follows. One compartment, nothing else rebuilt.
- Sets `EditorView.darkTheme` too, so CodeMirror's built-in dark styles apply.
- No theme service, no `toggle()`. No theme shipped, no theme package imported.

## 4. Sockets

CodeMirror asks for DOM in some places. Socket = your Angular UI, declared inside the editor element, placed by us where it belongs.

Config (DI) says *what runs*. Socket says *how it looks*.

```html
<ngx-code-mirror-editor [doc]="source()">

  <ngx-code-mirror-panel>
    <ngx-code-mirror-panel-header>Problems</ngx-code-mirror-panel-header>
    <ngx-code-mirror-panel-content>{{ count() }} found</ngx-code-mirror-panel-content>
    <ngx-code-mirror-panel-footer><button ngxCodeMirrorAcceptChunk>Accept current</button></ngx-code-mirror-panel-footer>
  </ngx-code-mirror-panel>

  <ngx-code-mirror-search-panel>
    <input ngxCodeMirrorSearchInput />
    <button ngxCodeMirrorSearchNext>Next</button>
    <button ngxCodeMirrorSearchClose>Close</button>
  </ngx-code-mirror-search-panel>

  <ng-template ngxCodeMirrorLintMessage let-diagnostic>{{ diagnostic.message }}</ng-template>

  <ng-template ngxCodeMirrorChunkControls>
    <button ngxCodeMirrorAcceptChunk>Keep</button>
    <button ngxCodeMirrorRejectChunk>Undo</button>
  </ng-template>
</ngx-code-mirror-editor>
```

### Three forms. Rule = how many times shown

| Form | When | Why |
|---|---|---|
| **Component**, composable parts | once per editor: panels | its host element moves into CodeMirror. Bindings, DI, state keep working ✔ |
| **`<ng-template>`** | many times: per message, chunk, fold, row | one element can't be in two places |
| **Behavior directive** on your button / input | an action or a field | finds its target by DI. You own element + style |

### Behavior directives

- Act on nearest scope: `ngxCodeMirrorAcceptChunk` inside `ngxCodeMirrorChunkControls` = that chunk; anywhere else in the editor = chunk at cursor ✔
- Parts find parent by DI (`ngxCodeMirrorSearchNext` → `ngx-code-mirror-search-panel`). Outside it: Angular's missing provider error.
- No styles from us. Parts (`-header`, `-content`, `-footer`) = layout slots only.

### How it connects

- Socket injects `CODE_MIRROR_EDITOR`, adds native extension with only the render option. CodeMirror merges it with app's config ✔
- Editor has no `<ng-content>`: sockets aren't visible until placed ✔
- `@if` around socket: added / removed live ✔
- Panel closed, reopened: same component, typed text kept ✔
- No socket: CodeMirror's own look.
- Same UI for every editor: wrap editor + sockets in own component.
- App config set same render option too: CodeMirror's merge error.

### Catalog

| Entry | Component (once) | Template (many) → gets | Behavior directives |
|---|---|---|---|
| root | `ngx-code-mirror-panel` (`top`) | `ngxCodeMirrorHoverTooltip` (`hoverTime`, `hideOnChange`) → word under the pointer, or `data` from `withHoverSource()` | |
| root | `ngx-code-mirror-placeholder` | | |
| `/search` | `ngx-code-mirror-search-panel` (`top`) | | `ngxCodeMirrorSearchInput`, `ngxCodeMirrorReplaceInput`, `ngxCodeMirrorSearchNext`, `ngxCodeMirrorSearchPrevious`, `ngxCodeMirrorReplaceNext`, `ngxCodeMirrorReplaceAll`, `ngxCodeMirrorSearchClose` |
| `/lint` | | `ngxCodeMirrorLintMessage` → `Diagnostic` | |
| `/diff/unified` | | `ngxCodeMirrorChunkControls` | `ngxCodeMirrorAcceptChunk`, `ngxCodeMirrorRejectChunk` |
| `/diff/split` | | `ngxCodeMirrorRevertControl` → direction. One `<button>` root: CodeMirror positions it | |
| `/autocomplete` later | | `ngxCodeMirrorCompletionInfo`, `ngxCodeMirrorCompletionOption` (`position`) → `Completion` | |
| `/language` later | | `ngxCodeMirrorFoldPlaceholder` → line count | `ngxCodeMirrorUnfold` |

### Resolved ends

Each prototyped in real browser. Panel, search, chunk controls, lint message: also with real Angular 22 views, zoneless ✔

| End | Resolution |
|---|---|
| Search focus | `ngxCodeMirrorSearchInput` marks the field. Open + reopen focus it ✔ |
| Lint panel | Socket changes diagnostics at the source: `transactionExtender` re-sends `setDiagnosticsEffect` with our `renderMessage`. Covers text tooltip, gutter tooltip, panel ✔ Own `renderMessage` on a diagnostic wins |
| Fold marker | Dropped: no socket. Gutter stays app config: `foldGutter({ openText, closedText, markerDOM })` + CSS. Why: each `foldGutter()` = own column, so a socket gutter means two columns or CSS hiding (fragile: same class, empty viewport shows both; app's `domEventHandlers` lost). One Angular view per visible line for a chevron. Angular adds nothing |
| Completion side box | New socket `ngxCodeMirrorCompletionInfo`: own tooltip beside selected row, from `selectedCompletion()`. Works for any source, language packages too. Flips at screen edge ✔ Hides native box |
| Cleanup, no end signal | After each editor update: view whose element left the page is destroyed. 5 rounds of completion + lint hover: none left over, none reused after destroy. Editor destroyed: 0 left ✔ |

What stays CodeMirror's: action buttons + source around a lint message. No match count in search.

Later, if asked: cursor tooltip, custom gutter, inline widgets. Need ranges kept in editor state, bigger design.

## What this removes

- Unified re-collapse bug: options fixed at creation, nothing rebuilt.
- Unified never collapsing on load: text is in first state.
- `[extensions]` input, multi token, theme service, `enabled` switch on unified diff.

## Must be in the docs (when written)

- Fold gutter is app config, no socket. Looks: `foldGutter({ openText, closedText })`, CSS on `.cm-foldGutter`, or `markerDOM` for own DOM. Icons (e.g. `@ng-icons` SVG strings): `markerDOM` builds the element.
- `foldGutter()` raw at two levels = two columns: not a nearest-wins value. Replaceable per route: list it as a token (`FOLD_GUTTER`), provide the token again below. Same rule as every option-taking extension (see Scopes).

## Decided

1. `[doc]` opens a new document. One-way in.
2. `[readonly]` input on editor. `disabled` only on `/forms` field.
3. Levels merge. Replace by token.
4. Sockets in editor content: component (once), `<ng-template>` (many), directive (action). Documented form: `<ng-template>`, not `*`.

## Build order

1. ✔ Editor + handle
2. ✔ `provideCodeMirror`, `withExtensions`, `withTheme`
3. ✔ Root sockets: panel, hover tooltip, placeholder
4. ✔ `/forms`, `/diff/unified`, `/diff/split`
5. `/search`, `/lint`
6. Later, same pattern: `/autocomplete`, `/language`
