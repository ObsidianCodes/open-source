# Pending analysis

Design log for `@obsidiancodes/ngx-codemirror*`. Decided items are kept for context. Open items wait on a decision from the maintainer.

## Theme feature

### Decided

- Function name: `provideCodeMirrorTheme()`.
- Package: new `@obsidiancodes/ngx-codemirror-theme`. Core loses its `theme` field, so there is one theme path.
- Feature pattern: Angular-style `withX()` functions, kind-tagged (`ɵkind` + `ɵproviders`), as in `provideHttpClient` and `provideRouter`.
- Incompatible features (CSS vs Tailwind): for now, throw at runtime in dev mode. This matches Angular, which checks only at runtime (e.g. `withXsrfConfiguration()` with `withNoXsrfProtection()` throws).
- Signature: `provideCodeMirrorTheme({ initial }, withThemeTokens({ default, light, dark }))`.
  - The common config holds only the **initial** theme. No signal in the config.
  - Runtime switching goes through a theme service. It holds a signal seeded from the config and switches every editor injected at that level, by flipping an attribute such as `data-ngx-cm-theme`, with no CodeMirror reconfiguration.
- One feature, `withThemeTokens()`. The separate `withCssStyle()` / `withTailwindCssStyles()` were merged: once both take variable names only, their input is identical. The CSS vs Tailwind difference lives in the presets.
- Tokens are CSS custom properties (`--ngx-cm-*`). The library ships one base `EditorView.theme` that reads them, so there's no fight with CodeMirror's built-in styles and no `!` needed.
- Every token has a built-in default: `var(--ngx-cm-bg, <built-in>)`.
- Theme object: `{ default, light, dark }`, each a partial of the token keys. Precedence: active theme, then `default`, then built-in.
- Theme keys are fixed to `light` / `dark` (plus `default`). Any-name keys (high-contrast, brand themes) are deferred: they can be added later without breaking anyone.
- Values are variable **names** only, never raw values. Typed as `` `--${string}` ``, so `'#abc'` fails to compile. Users write `'--color-zinc-900'`, and the library emits `--ngx-cm-bg: var(--color-zinc-900)`.
- Presets, like spartan's:
  - plain CSS (`ngx-codemirror-preset.css`) and Tailwind preset files define every token for light and dark;
  - single-theme apps import one and are done;
  - `withThemeTokens()` is only needed for custom tokens, at any provider level, and overrides the preset (editor element beats `:root`).
- Preset precedence: light values on `:root` (inherited); the dark block is wrapped in `:where(.cm-editor[data-ngx-cm-theme="dark"])` (zero specificity). A preset must never beat `withThemeTokens()`, which sets variables on the editor element.
- Per-language syntax colours are part of the theme object: `languages: { sql: { syntaxComment: '--…' } }` inside `default` / `light` / `dark`.
  - The language lib marks each editor with `data-ngx-cm-language`.
  - The theme emits `[data-ngx-cm-language=sql] { … }` overrides.
  - Mixed-language documents (e.g. JavaScript inside HTML) use `HighlightStyle.define(…, { scope })`.
  - Precedence: active theme + language, then active theme, then default + language, then default, then built-in.
- Token naming: CodeMirror `.cm-*` class + property, in camelCase (full list in `design/theme-tokens.md`). Built-in defaults = CodeMirror's own values.
- Lint severity colours (squiggles, markers, diagnostic borders) are not themeable: they keep CodeMirror's stock colours in every theme.
- Dark defaults only fill gaps where CodeMirror has none (proposed: one-dark palette). Every token stays overridable.
- Syntax tokens: all 20, CodeMirror's 14 `defaultHighlightStyle` groups plus function, property, operator, punctuation, tag and attribute (default: inherit).
- Dark flag: kept in sync. CodeMirror's `EditorView.darkTheme` follows the active theme, together with the `data-ngx-cm-theme` attribute (set through `EditorView.editorAttributes`, not by touching the DOM).
- `CodeMirrorThemeService`: a thin injectable, provided by `provideCodeMirrorTheme()`.
  - One instance at app level is the norm; users provide more at lower levels if needed. DI resolves the instance for each editor.
  - API: `theme: Signal<Theme>` (read-only), `setLight()`, `setDark()`, `set(theme)`, `toggle()`, `bind(source)`.
  - `Theme = 'light' | 'dark'`. No `'system'`: detecting the operating-system setting is the app's job, which then calls `set()` / `bind()`.
- `bind()` overloads (not part of the config; the app's own service calls it):
  - `bind(source: Signal<Theme>): EffectRef`: the caller owns the effect and destroys it.
  - `bind(source: Signal<Theme>, injector: Injector): void`: the effect is tied to the caller's injector.
  - The service keeps no reference to bindings. Each call creates an independent binding; not binding twice is the caller's responsibility.
- Applying a theme change: each editor reacts by itself, with no registry and no list of editors.
  - Core owns `type CodeMirrorTheme = 'light' | 'dark'` and the token `CODEMIRROR_ACTIVE_THEME: InjectionToken<Signal<CodeMirrorTheme>>`. Core never imports the theme lib.
  - `CodeMirrorEditorService` (one per editor) injects the token. It holds a theme compartment and has one `effect()` in its constructor that reconfigures it: `EditorView.darkTheme` plus the `data-ngx-cm-theme` attribute through `EditorView.editorAttributes`. Same pattern as `editable` / `readOnly`.
  - `mount()` seeds the compartment from the current value (`untracked`), so editors created after a theme change start correct.
  - The token has a root default: a constant `'light'` signal, like the other core tokens. Without the theme lib, editors get `data-ngx-cm-theme="light"` and CodeMirror's light mode: stock look, no null checks.
- Theme lib: `CodeMirrorThemeService` is a signal plus setters, with no editor list and no plugin. Its only effect is the one `bind()` creates.
  - `provideCodeMirrorTheme()` is wiring only: config token, service, `{ provide: CODEMIRROR_ACTIVE_THEME, useFactory: () => inject(CodeMirrorThemeService).theme }`, the features' providers, and the fixed CSS-variable base theme registered as feature `'theme'`.
  - DI resolves the token at the nearest level, which is the same level as the service.
- Pattern for future runtime concerns (e.g. language switching): one specific typed token in core per concern. No generic reactive feature contract.
- Adapter for `@uiw/codemirror-themes` settings: out of core, post-v1 roadmap. Tracked in #8.
- Tailwind v4 may drop variables that are referenced only from TS config: tracked in #7, to resolve before v1.

### Open

- **Compile-time incompatibility.** Deferred: the maintainer will show the ngrx-toolkit (angular-architects) approach. Each feature function carries its own type, and the provider combines those types: strict overloads on the public signature, loose types in the implementation.
- **Syntax colours.** Need `HighlightStyle` and `syntaxHighlighting` from `@codemirror/language`. Place them in `ngx-codemirror-language`, or in a `ngx-codemirror-theme/highlight` sub-path with `@codemirror/language` as an optional peer dependency? Colours themselves are `--ngx-cm-syntax-*` tokens (see the decided items), so no Tailwind-specific highlighter is needed.
- **Escape hatch.** Keep a `withThemeExtension(ext)` feature for a raw CodeMirror theme (e.g. `oneDark`)? Does it compose with `withThemeTokens()`, or replace it?

## Core / feature contract

- Same-kind feature across levels: replace (today) or merge a child's partial config over the parent's?
- Named configs, e.g. `provideCodeMirrorConfig('sql', {...})` plus an input to pick one, vs nesting providers only.
- Live config: config is read once when the editor is created. Should later changes reconfigure open editors? This links to the theme service.
- Make `CodeMirrorEditorService` public for advanced use (raw `EditorView` access)?
- `onDestroy$` holds the function that unregisters the destroy callback, not an Observable. Rename, or move the cleanup into the constructor?
- SSR guard, and `root` for shadow DOM.
- `setDoc()` compares with `doc.toString()`, which is O(n) on every sync. Optimise later.

Decided:
- `mount()` may run once per service instance. A second call throws (guarded by a `called` flag), in dev and production.

## View / forms

- Signal forms (`FormValueControl`) is supported but untested: add a spec and a demo using `[formField]`.
- Classic forms (`formControl`, `ngModel`) are not supported. Add a `ControlValueAccessor` as a separate directive in the view lib?

## Lint

- Map signal-forms validation `errors` to lint diagnostics? Needs each error to carry a text range.
- One lint source, or several at once (e.g. syntax plus business rules)?
- Lint colours: covered by the theme token list (see the token list above).

## Diff

- `<ngx-codemirror-diff>` component (`MergeView`) and the inline view (`unifiedMergeView`): API not designed yet.

## Release / CI

- While packages are at 0.0.x, a feature lib's peer range on core (`^0.0.x`) matches exactly one core version, so every core release forces a release of every feature lib. This resolves at 1.0.
- Bumping core cascades a patch to every dependent lib (Nx `updateDependents`). Accept, or configure?
- Majors for all packages together is a release habit, not enforced by config.
- CI runs `typecheck`, a target that no longer exists. Drop it or re-add it.
- CI doesn't run the demo's e2e tests (Playwright). Add them?
