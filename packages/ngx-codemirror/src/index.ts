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
export { NgxPanel } from './lib/templates/panel';
export { NgxPanelContent } from './lib/templates/panel-content';
export { NgxPanelFooter } from './lib/templates/panel-footer';
export { NgxPanelHeader } from './lib/templates/panel-header';
export { NgxPlaceholder } from './lib/templates/placeholder';
export {
  NgxHoverTooltipDirective,
  type CodeMirrorHover,
  type CodeMirrorHoverSource,
} from './lib/templates/hover-tooltip.directive';

// For this package's other entry points. Not public API.
export { ɵCodeMirrorController, ɵdescribeConflict } from './lib/editor/controller';
export { ɵCodeMirrorHostDirective } from './lib/editor/host.directive';
export { ɵTemplateRendererDirective } from './lib/templates/template-renderer.directive';
