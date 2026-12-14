export { NgxCodeMirrorEditor } from './lib/editor/editor';
export { CODE_MIRROR_EDITOR, type CodeMirrorEditor } from './lib/editor/handle';
export {
  provideCodeMirror,
  withExtensions,
  withTheme,
  type CodeMirrorFeature,
} from './lib/config/provide';
export {
  CODE_MIRROR_THEME_MODE,
  type CodeMirrorConfig,
  type CodeMirrorExtensionItem,
  type CodeMirrorTheme,
  type CodeMirrorThemeMode,
} from './lib/config/tokens';
export { NgxCodeMirrorPanel } from './lib/templates/panel';
export { NgxCodeMirrorPanelContent } from './lib/templates/panel-content';
export { NgxCodeMirrorPanelFooter } from './lib/templates/panel-footer';
export { NgxCodeMirrorPanelHeader } from './lib/templates/panel-header';
export { NgxCodeMirrorPlaceholder } from './lib/templates/placeholder';
export { NgxCodeMirrorHoverTooltipDirective } from './lib/templates/hover-tooltip.directive';
export {
  CODE_MIRROR_HOVER_SOURCE,
  provideCodeMirrorHoverSource,
  type CodeMirrorHover,
  type CodeMirrorHoverSource,
  type CodeMirrorHoveredWord,
} from './lib/templates/hover-source';

// For this package's other entry points. Not public API.
export { ɵCodeMirrorController, ɵdescribeConflict } from './lib/editor/controller';
export { ɵCodeMirrorHostDirective } from './lib/editor/host.directive';
export { ɵTemplateRendererDirective } from './lib/templates/template-renderer.directive';
