import {
  CSP_NONCE,
  ErrorHandler,
  InjectionToken,
  computed,
  inject,
  isSignal,
  type Signal,
} from '@angular/core';
import { EditorState, type Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import {
  CODE_MIRROR_THEME_MODE,
  CONFIG,
  EXTENSION_ITEMS,
  THEME,
  type CodeMirrorConfig,
} from './tokens';

/**
 * The extensions configured for the editor being created, in precedence order. Each is a signal, and
 * gives the same object until it changes. Tokens are looked up from here: the nearest provider wins.
 */
export function injectConfiguredExtensions(): readonly Signal<Extension>[] {
  const items = new Set(inject(EXTENSION_ITEMS, { optional: true }));
  const extensions = [...items].map((item) => {
    const value: Extension | Signal<Extension> =
      item instanceof InjectionToken ? inject<Extension | Signal<Extension>>(item) : item;
    return isSignal(value) ? value : constantAsSignal(value);
  });

  const theme = inject(THEME, { optional: true });
  const mode = inject(CODE_MIRROR_THEME_MODE);
  const activeTheme = computed((): Extension => [
    EditorView.darkTheme.of(mode() === 'dark'),
    theme?.[mode()] ?? [],
  ]);

  return [
    ...extensions,
    activeTheme,
    constantAsSignal(configExtensions(inject(CONFIG, { optional: true }) ?? {})),
    constantAsSignal(angularExtensions()),
  ];
}

function constantAsSignal(extension: Extension): Signal<Extension> {
  return computed(() => extension);
}

function configExtensions({
  tabSize,
  lineSeparator,
  allowMultipleSelections,
}: CodeMirrorConfig): Extension {
  return [
    tabSize === undefined ? [] : EditorState.tabSize.of(tabSize),
    lineSeparator === undefined ? [] : EditorState.lineSeparator.of(lineSeparator),
    allowMultipleSelections === undefined
      ? []
      : EditorState.allowMultipleSelections.of(allowMultipleSelections),
  ];
}

/** What Angular already knows: the CSP nonce, and where errors go. */
function angularExtensions(): Extension {
  const nonce = inject(CSP_NONCE, { optional: true });
  const errors = inject(ErrorHandler);
  return [
    nonce ? EditorView.cspNonce.of(nonce) : [],
    EditorView.exceptionSink.of((error) => errors.handleError(error)),
  ];
}
