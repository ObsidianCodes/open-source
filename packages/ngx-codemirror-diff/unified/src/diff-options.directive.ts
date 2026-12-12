import { Directive, computed, inject, input } from '@angular/core';
import type { unifiedMergeView } from '@codemirror/merge';
import { Prec, type Extension } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { ɵCODEMIRROR_DIFF_CONFIG, ɵsameOptions, type ɵCodeMirrorDiffDefaults } from '@obsidiancodes/ngx-codemirror-diff';
import { DiffControls } from './diff-controls.directive';

/**
 * Per-instance unified diff options. Override `withDiffConfig()`'s values key by key
 * (`diffConfig` and `collapseUnchanged` are replaced whole, not merged).
 * `original` is not here: it is `DiffOriginal`'s one-way input.
 */
export type CodeMirrorUnifiedDiffOptions = Omit<Parameters<typeof unifiedMergeView>[0], 'original'>;

/**
 * Host directive of `NgxUnifiedDiffEditor`: what a build uses besides the original.
 * `withDiffConfig()` values, this editor's `ngxUnifiedDiffOptions` over them, and the extensions
 * that go with every build (diff keys, control templates' sync).
 */
@Directive()
export class DiffOptions {
  /** This editor's options, over `withDiffConfig()`'s. Exposed as `ngxUnifiedDiffOptions`. */
  readonly options = input<CodeMirrorUnifiedDiffOptions>({});

  /** `withDiffConfig()`, resolved: values plus `use*()` (key map). */
  private readonly config = inject(ɵCODEMIRROR_DIFF_CONFIG);
  private readonly controls = inject(DiffControls);
  private readonly defaults = toOptions(this.config);

  /**
   * Defaults plus this editor's options. Compared by value, so a new but equal options object
   * (an inline literal in a template, a recomputed `computed`) doesn't rebuild the diff.
   */
  readonly merged = computed(
    (): CodeMirrorUnifiedDiffOptions => {
      const merged = { ...this.defaults, ...this.options() };
      // A control template draws the buttons, unless they're off.
      const renderer = this.controls.renderer();
      if (renderer && merged.mergeControls !== false) merged.mergeControls = renderer;
      return merged;
    },
    { equal: ɵsameOptions },
  );

  /**
   * Extensions that go with every build. Diff keys from `useCustomDiffKeyMap()`: high precedence,
   * so they win over the default key map. Control templates' DOM sync.
   */
  readonly companions: Extension = [
    this.config.keyMap ? Prec.high(keymap.of(this.config.keyMap)) : [],
    this.controls.extension,
  ];
}

/** The config as `unifiedMergeView()` options. The key map is bound separately. */
function toOptions(
  // Split-only flags (`orientation`, `revertControls`) don't apply here.
  { keyMap: _keyMap, orientation: _orientation, revertControls: _revertControls, ...options }: ɵCodeMirrorDiffDefaults,
): CodeMirrorUnifiedDiffOptions {
  return options;
}
