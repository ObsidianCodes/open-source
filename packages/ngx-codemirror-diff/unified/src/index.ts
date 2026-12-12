export { NgxUnifiedDiffEditor } from "./unified-diff.directive";
export type { CodeMirrorUnifiedDiffOptions } from "./diff-options.directive";
export { NgxUnifiedDiffAccept } from "./diff-accept.directive";
export { NgxUnifiedDiffReject } from "./diff-reject.directive";

// Host directives of NgxUnifiedDiffEditor. Exported only because Angular requires it (NG3001):
// consumers' compilers see them through NgxUnifiedDiffEditor. Not public API.
export { DiffControls as ɵDiffControls } from "./diff-controls.directive";
export { DiffOptions as ɵDiffOptions } from "./diff-options.directive";
export { DiffOriginal as ɵDiffOriginal } from "./diff-original.directive";
