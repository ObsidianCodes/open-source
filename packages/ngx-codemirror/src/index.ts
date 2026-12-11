export { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from './lib/provider';
export { type CodeMirrorConfig } from './lib/model';
export { CODEMIRROR_THEME, type CodeMirrorTheme, type CodeMirrorThemeState } from './lib/theme-contract';
export { createCodeMirrorFeature, withExtensions, type CodeMirrorFeature } from './lib/feature/factory';
export {
  CodeMirrorEditorService,
  type CodeMirrorExtensionHandle,
  type CodeMirrorExtensionOptions,
  type CodeMirrorMountOptions,
  type CodeMirrorSelectOptions,
} from './lib/editor.service';
