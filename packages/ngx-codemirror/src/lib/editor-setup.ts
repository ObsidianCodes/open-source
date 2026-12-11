import { assertInInjectionContext, effect, inject, untracked } from "@angular/core";
import { Annotation, Compartment, Transaction, type Extension, type Text } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { CODEMIRROR_CONFIG } from "./provider";
import { CODEMIRROR_THEME, type CodeMirrorTheme, type CodeMirrorThemeState } from "./theme-contract";
import { minimalChange } from "./utils";

/* Internal (`ɵ`): what every view owner shares (`ngxCodemirror`, the split diff). Not public API. */

/** Marks transactions from {@link ɵsetDoc}: the change came from outside the editor. */
const External = Annotation.define<boolean>();

/** Attribute set on `.cm-editor` with the active theme. */
const THEME_ATTRIBUTE = "data-ngx-cm-theme";

/**
 * What the active theme puts inside CodeMirror: its dark flag, the theme attribute,
 * and that mode's theme extension (none = stock CodeMirror).
 */
function themeExtensions(theme: CodeMirrorTheme, { extensions }: CodeMirrorThemeState): Extension {
  return [
    EditorView.darkTheme.of(theme === "dark"),
    EditorView.editorAttributes.of({ [THEME_ATTRIBUTE]: theme }),
    extensions[theme] ?? [],
  ];
}

/**
 * Nearest config and theme, for any number of views. Call in the owner's injection context.
 *
 * - Returns the base extensions: registered features (core config facets and every `with*()`),
 *   then the theme. Call it when creating each view: theme read then (current value).
 *   Features are fixed; later config changes don't reconfigure views.
 * - Follows the theme: one effect reconfigures every view `views()` returns. Reactive: reruns
 *   when the views change (one Compartment, a slot per state).
 */
export function ɵinjectCodeMirrorSetup(views: () => readonly EditorView[]): () => Extension {
  assertInInjectionContext(ɵinjectCodeMirrorSetup);
  const { features } = inject(CODEMIRROR_CONFIG);
  const themeState = inject(CODEMIRROR_THEME);
  const theme = new Compartment();

  effect(() => {
    const extensions = themeExtensions(themeState.active(), themeState);
    for (const view of views()) view.dispatch({ effects: theme.reconfigure(extensions) });
  });

  return () => [
    ...features.map((f) => f.extensions),
    theme.of(themeExtensions(untracked(themeState.active), themeState)),
  ];
}

/**
 * Sets the view's document, for changes from outside the editor (loading a file, a bound value).
 *
 * - Not added to undo history: the user can't undo past an outside value.
 * - Marked as outside (internal `External` annotation), not a user edit.
 * - Does nothing if `doc` matches the current text.
 * - A string changes only the part that differs, so cursor, decorations and incremental
 *   state survive. Comparing costs one `toString()` of the current doc, unless `current` is given.
 * - A `Text` compares structurally (`eq`, fast when it shares parts with the current doc)
 *   and replaces the whole document when different. No string built.
 *
 * @param current The view's text, if the caller already has it as a string: skips the
 *   `toString()`. Must be exact (checked in dev mode). Ignored for a `Text` `doc`.
 */
export function ɵsetDoc(view: EditorView, doc: string | Text, current?: string): void {
  const state = view.state;
  let changes: { from: number; to: number; insert: string | Text } | null;
  if (typeof doc === "string") {
    if (current !== undefined && (typeof ngDevMode === "undefined" || ngDevMode) && current !== state.doc.toString()) {
      throw new Error("setDoc: `current` is not the editor's text (stale, or the state was replaced).");
    }
    changes = minimalChange(current ?? state.doc.toString(), doc);
  } else {
    changes = doc.eq(state.doc) ? null : { from: 0, to: state.doc.length, insert: doc };
  }
  if (!changes) return;
  view.dispatch({
    changes,
    annotations: [External.of(true), Transaction.addToHistory.of(false)],
  });
}
