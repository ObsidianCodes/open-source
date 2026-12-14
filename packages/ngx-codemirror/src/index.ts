export { NgxCodemirrorEditor } from './lib/editor/editor';
export { CODEMIRROR_EDITOR, type CodeMirrorEditor } from './lib/editor/handle';
export {
  provideCodeMirror,
  withExtensions,
  withTheme,
  type CodeMirrorFeature,
} from './lib/config/provide';
export {
  CODEMIRROR_THEME_MODE,
  type CodeMirrorConfig,
  type CodeMirrorExtensionItem,
  type CodeMirrorTheme,
  type CodeMirrorThemeMode,
} from './lib/config/tokens';
export { NgxPanel, NgxPanelContent, NgxPanelFooter, NgxPanelHeader } from './lib/sockets/panel';
export { NgxPlaceholder } from './lib/sockets/placeholder';
export {
  NgxHoverTooltip,
  type CodeMirrorHover,
  type CodeMirrorHoverSource,
} from './lib/sockets/hover-tooltip';

// For this package's other entry points. Not public API.
export { ɵCodeMirrorController, ɵdescribeConflict } from './lib/editor/controller';
export { ɵCodeMirrorHost } from './lib/editor/host';
export { ɵrenderTemplate, type ɵRenderedTemplate } from './lib/sockets/render-template';
