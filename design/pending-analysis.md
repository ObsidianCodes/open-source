# Pending analysis

Design log for `@obsidiancodes/ngx-codemirror*`. Decided items are kept for context. Open items wait on a decision from the maintainer.

## Theme feature

### Decided

- Function name: `provideCodeMirrorTheme()`. Package: `@obsidiancodes/ngx-codemirror-theme`. Core has no `theme` field.
- **No token system (option A).** The theme lib takes plain CodeMirror `Extension`s, the common API every CodeMirror theme package exports (`EditorView.theme(...)`, optionally `syntaxHighlighting(...)` and `EditorView.darkTheme.of(true)`). `oneDark`, `@uiw` and `thememirror` themes all work as is.
  - Tailwind / design-system users write a small TS theme that points at CSS variables: `EditorView.theme({ '&': { backgroundColor: 'var(--color-zinc-900)' } })`.
  - Theming from CSS alone (stylesheet rules or Tailwind classes against `.cm-*`) is not supported: CodeMirror's injected styles win over the app's CSS. Accepted trade-off.
- Signature: `provideCodeMirrorTheme({ initial }, withThemes({ light?, dark? }))`.
  - The config holds only the **initial** theme, never a signal. (The exact config shape is still open, see below.)
  - `withThemes()` takes one `Extension` per mode. A mode not given uses stock CodeMirror for that mode.
  - Feature pattern: Angular-style `withX()` functions, kind-tagged (`ɵkind` + `ɵproviders`); kinds are an `as const` object, not an `enum`. Duplicate features throw in dev mode.
- Theme keys are fixed to `light` / `dark`. Any-name keys are deferred: they can be added later without breaking anyone.
- Core token `CODEMIRROR_THEME_EXTENSIONS: InjectionToken<Partial<Record<CodeMirrorTheme, Extension>>>` (root default `{}`), provided by `withThemes()`.
  - The editor reuses its theme compartment and effect, reconfiguring to `[dark flag, theme attribute, extensions[theme] ?? []]`. A theme's own dark flag and highlight style switch with it.
- Dark flag: CodeMirror's `EditorView.darkTheme` follows the active theme, together with the `data-ngx-cm-theme` attribute (set through `EditorView.editorAttributes`, not by touching the DOM).
- Syntax colours come from each theme's own highlight style. The language lib installs `defaultHighlightStyle` with `{ fallback: true }`, so any theme's highlight style wins, and editors without one still look stock.
- `CodeMirrorThemeService`: a thin injectable, provided by `provideCodeMirrorTheme()`.
  - One instance at app level is the norm; users provide more at lower levels if needed. DI resolves the instance for each editor.
  - API: `theme: Signal<CodeMirrorTheme>` (read-only), `setLight()`, `setDark()`, `set(theme)`, `toggle()`, `bind(source)`.
  - `CodeMirrorTheme = 'light' | 'dark'`. No `'system'`: detecting the operating-system setting is the app's job, which then calls `set()` / `bind()`.
  - A signal plus setters, with no editor list and no plugin. Its only effect is the one `bind()` creates.
- `bind()` overloads (not part of the config; the app's own service calls it):
  - `bind(source: Signal<CodeMirrorTheme>): EffectRef`: the caller owns the effect and destroys it.
  - `bind(source: Signal<CodeMirrorTheme>, injector: Injector): void`: the effect is tied to the caller's injector.
  - The service keeps no reference to bindings; not binding twice is the caller's responsibility.
- Applying a theme change: each editor reacts by itself, with no registry and no list of editors.
  - Core owns `type CodeMirrorTheme` and `CODEMIRROR_ACTIVE_THEME: InjectionToken<Signal<CodeMirrorTheme>>`, root default a constant `'light'` signal. Core never imports the theme lib.
  - `CodeMirrorEditorService` (one per editor) injects both core theme tokens. One `effect()` in its constructor reconfigures the theme compartment. Same pattern as `editable` / `readOnly`.
  - `mount()` seeds the compartment from the current value (`untracked`), so editors created after a theme change start correct.
  - `provideCodeMirrorTheme()` is wiring only: config token, service, `{ provide: CODEMIRROR_ACTIVE_THEME, useFactory: () => inject(CodeMirrorThemeService).theme }`, and the features' providers. DI resolves the tokens at the nearest level.
- Pattern for future runtime concerns (e.g. language switching): one specific typed token in core per concern. No generic reactive feature contract.
- Tailwind v4 may not emit theme variables referenced only from TS (now: from a user's `EditorView.theme` with `var(--color-…)`): tracked in #7, to check before v1.

### Superseded (kept for context)

Replaced by option A (no token system): the `--ngx-cm-*` token catalogue (80 tokens named after `.cm-*` classes, list in `design/theme-tokens.md`), `withThemeTokens({ default, light, dark })` and its precedence chain, variable-name-only values, the CSS / Tailwind presets and their generator, per-language overrides through `data-ngx-cm-language`, the syntax-colours contract (`CODEMIRROR_SYNTAX_COLORS`, option D), the separate `withThemeExtension()` mode and its exclusivity rule, and the `@uiw` settings adapter (#8: `@uiw` themes are plain extensions, so no adapter is needed).

### Open

- **Compile-time incompatibility.** Deferred: the maintainer will show the ngrx-toolkit (angular-architects) approach. Each feature function carries its own type, and the provider combines those types: strict overloads on the public signature, loose types in the implementation. (With a single `withThemes()` feature there's nothing incompatible yet; it matters once more features exist.)
- **Config shape.** Keep `{ initial }` required, or default `initial` to `'light'` and make the config optional?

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
- Lint colours: severity colours stay CodeMirror stock; anything else comes from the active theme extension.

## Diff

- `<ngx-codemirror-diff>` component (`MergeView`) and the inline view (`unifiedMergeView`): API not designed yet.

## Release / CI

- While packages are at 0.0.x, a feature lib's peer range on core (`^0.0.x`) matches exactly one core version, so every core release forces a release of every feature lib. This resolves at 1.0.
- Bumping core cascades a patch to every dependent lib (Nx `updateDependents`). Accept, or configure?
- Majors for all packages together is a release habit, not enforced by config.
- CI runs `typecheck`, a target that no longer exists. Drop it or re-add it.
- CI doesn't run the demo's e2e tests (Playwright). Add them?
