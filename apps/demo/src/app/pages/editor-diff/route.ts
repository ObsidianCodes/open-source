import type { Routes } from "@angular/router";
import { provideCodeMirrorConfig } from "@obsidiancodes/ngx-codemirror";
import { acceptChunk, goToNextChunk, goToPreviousChunk, rejectChunk } from "@codemirror/merge";
import { useDiffMergeControls, withDiffConfig } from "@obsidiancodes/ngx-codemirror-diff";
import { useCustomDiffKeyMap } from "@obsidiancodes/ngx-codemirror-diff/commands";
import { MergeButton } from "./merge-button";
import { SplitDiffPage } from "./split-diff-page";
import { UnifiedDiffPage } from "./unified-diff-page";

/** One route per diff mode. Each mode is its own entry point, so each page only loads its own code. */
export default [
  { path: "", pathMatch: "full", redirectTo: "unified" },

  // Unified: one editor, `ngxUnifiedDiff` directive on <ngx-codemirror-field>.
  {
    path: "unified",
    title: "Diff editor: Unified",
    data: {
      description:
        "ngxUnifiedDiff on <ngx-codemirror-field>. Route: withDiffConfig (collapse, accept/reject as an Angular component (MergeButton), keys Alt-↓/↑ next/previous, Mod-Alt-y/n accept/reject). Checkboxes: per-instance ngxUnifiedDiffOptions. Buttons below: @codemirror/merge commands via run().",
    },
    component: UnifiedDiffPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2 },
        withDiffConfig(
          { collapseUnchanged: { margin: 2, minSize: 4 }, syntaxHighlightDeletions: true, deletedChunkMaxLines: 500 },
          // Accept/reject controls: an Angular component, rendered per chunk with the editor's injectors.
          useDiffMergeControls(MergeButton),
          // CodeMirror's own commands, bound as they are: no wrappers.
          useCustomDiffKeyMap([
            { key: "Alt-ArrowDown", run: goToNextChunk },
            { key: "Alt-ArrowUp", run: goToPreviousChunk },
            { key: "Mod-Alt-y", run: (view) => acceptChunk(view) },
            { key: "Mod-Alt-n", run: (view) => rejectChunk(view) },
          ]),
        ),
      ),
    ],
  },

  // Split: placeholder until <ngx-codemirror-diff> (MergeView) exists.
  // Split: <ngx-codemirror-split-diff-editor>, a MergeView. Same withDiffConfig: shared + split-only flags, keys in both editors.
  {
    path: "split",
    title: "Diff editor: Split",
    data: {
      description:
        "<ngx-codemirror-split-diff-editor>: two editors (MergeView), shared config, features and live theme. Route: withDiffConfig (collapse, revertControls a-to-b, keys Alt-↓/↑). Controls: per-instance options, applied with MergeView.reconfigure() (editors stay).",
    },
    component: SplitDiffPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2 },
        withDiffConfig(
          { collapseUnchanged: { margin: 2, minSize: 4 }, revertControls: "a-to-b" },
          useCustomDiffKeyMap([
            { key: "Alt-ArrowDown", run: goToNextChunk },
            { key: "Alt-ArrowUp", run: goToPreviousChunk },
          ]),
        ),
      ),
    ],
  },
] satisfies Routes;
