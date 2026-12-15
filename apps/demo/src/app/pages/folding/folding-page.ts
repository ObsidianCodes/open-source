import { Component, inject, signal } from '@angular/core';
import { foldAll, unfoldAll } from '@codemirror/language';
import { NgxCodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
import {
  NgxCodeMirrorFoldPlaceholderDirective,
  NgxCodeMirrorUnfoldDirective,
} from '@obsidiancodes/ngx-codemirror/language';
import { FOLDING_SAMPLE } from '../../codemirror/demo-folding';
import { AppTheme } from '../../theme';

@Component({
  selector: 'app-folding-page',
  imports: [
    NgxCodeMirrorEditor,
    NgxCodeMirrorFoldPlaceholderDirective,
    NgxCodeMirrorUnfoldDirective,
  ],
  template: `
    <h2>Folding</h2>
    <p>
      Fold source, <code>foldGutter()</code> (▾ ▸ by its options), <code>foldKeymap</code>:
      <code>route.ts</code>. No socket for the gutter: it is plain config.
    </p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="own()" (change)="own.set(!own())" /> own placeholder
        (off: CodeMirror's "…"; shows from the next fold)</label
      >
    </div>

    <ngx-code-mirror-editor #editor="ngxCodeMirror" [doc]="sample" aria-label="Folding editor">
      @if (own()) {
        <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
          <button
            class="folded"
            ngxCodeMirrorUnfold
            [attr.aria-label]="'Unfold ' + lines + ' lines'"
          >
            ⋯ {{ lines }} {{ lines === 1 ? 'line' : 'lines' }}
          </button>
        </ng-template>
      }
    </ngx-code-mirror-editor>

    <div class="controls">
      <button type="button" (click)="editor.run(foldAll)">Fold all</button>
      <button type="button" (click)="editor.run(unfoldAll)">Unfold all</button>
    </div>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      align-items: center;
      margin: 12px 0;
    }
    .folded {
      margin: 0 4px;
      padding: 0 6px;
      border: none;
      border-radius: 8px;
      background: #1565c0;
      color: #fff;
      font:
        11px system-ui,
        sans-serif;
      cursor: pointer;
    }
  `,
})
export class FoldingPage {
  protected readonly theme = inject(AppTheme);
  protected readonly sample = FOLDING_SAMPLE;
  protected readonly own = signal(true);
  protected readonly foldAll = foldAll;
  protected readonly unfoldAll = unfoldAll;
}
