import { Directive, computed, inject, input } from '@angular/core';
import type { unifiedMergeView } from '@codemirror/merge';
import { Prec, type Extension } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { ɵCODEMIRROR_DIFF_CONFIG, type ɵCodeMirrorDiffDefaults } from '@obsidiancodes/ngx-codemirror-diff';
import { DiffControls } from './diff-controls.directive';
import { sameOptions } from './utils';

/**
 * Per-instance unified diff options. Override `withDiffConfig()`'s values key by key
 * (`diffConfig` and `collapseUnchanged` are replaced whole, not merged).
 * `original` is not here: it is the directive's own two-way input.
 */
export type CodeMirrorUnifiedDiffOptions = Omit<Parameters<typeof unifiedMergeView>[0], 'original'>;

/**
 * Host directive of `NgxUnifiedDiff`: what a build uses besides the original.
 * `withDiffConfig()` values, this editor's `ngxUnifiedDiffOptions` over them, and the extensions
 * that go with every build (diff keys, control components' sync).
 */
@Directive()
export class DiffOptions {
  /** This editor's options, over `withDiffConfig()`'s. Exposed as `ngxUnifiedDiffOptions`. */
  readonly options = input<CodeMirrorUnifiedDiffOptions>({});

  /** `withDiffConfig()`, resolved: values plus `use*()` (control component, key map). */
  private readonly config = inject(ɵCODEMIRROR_DIFF_CONFIG);
  private readonly controls = inject(DiffControls);
  private readonly defaults = toOptions(this.config, this.controls);

  /**
   * Defaults plus this editor's options. Compared by value, so a new but equal options object
   * (an inline literal in a template, a recomputed `computed`) doesn't rebuild the diff.
   */
  readonly merged = computed(
    (): CodeMirrorUnifiedDiffOptions => {
      const options = this.options();
      const merged = { ...this.defaults, ...options };
      // `true` here means "show buttons": keep the configured component (useDiffMergeControls), if any.
      if (options.mergeControls === true && this.controls.renderer) {
        merged.mergeControls = this.defaults.mergeControls;
      }
      return merged;
    },
    { equal: sameOptions },
  );

  /**
   * Extensions that go with every build. Diff keys from `useCustomDiffKeyMap()`: high precedence,
   * so they win over the default key map. Control components' DOM sync.
   */
  readonly companions: Extension = [
    this.config.keyMap ? Prec.high(keymap.of(this.config.keyMap)) : [],
    this.controls.extension,
  ];
}

/**
 * The config as `unifiedMergeView()` options. The key map is bound separately; the control
 * component becomes this editor's renderer (unless `mergeControls: false`).
 */
function toOptions(
  { keyMap: _keyMap, mergeControlsComponent: _component, ...options }: ɵCodeMirrorDiffDefaults,
  { renderer }: DiffControls,
): CodeMirrorUnifiedDiffOptions {
  return renderer && options.mergeControls !== false ? { ...options, mergeControls: renderer } : options;
}
