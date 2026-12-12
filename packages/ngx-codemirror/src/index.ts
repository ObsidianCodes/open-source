export { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from './lib/provider';
export { type CodeMirrorConfig } from './lib/model';
export { CODEMIRROR_THEME, type CodeMirrorTheme, type CodeMirrorThemeState } from './lib/theme-contract';
export { createCodeMirrorFeature, withExtensions, type CodeMirrorFeature } from './lib/feature/factory';
export {
  CODEMIRROR_EDITOR,
  type CodeMirrorEditor,
  type CodeMirrorExtensionHandle,
  type CodeMirrorExtensionOptions,
  type CodeMirrorSelectOptions,
} from './lib/editor';
export { ɵinjectCodeMirrorSetup, ɵsetDoc } from './lib/editor-setup';
export { ɵCodeMirrorEditorBinding } from './lib/editor-binding';
