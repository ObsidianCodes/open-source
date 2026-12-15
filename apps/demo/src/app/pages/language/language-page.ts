import { Component, inject, signal } from '@angular/core';
import { foldAll, unfoldAll } from '@codemirror/language';
import { NgxCodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
import { NgxCodeMirrorCompletionInfoDirective } from '@obsidiancodes/ngx-codemirror/autocomplete';
import {
  NgxCodeMirrorFoldPlaceholderDirective,
  NgxCodeMirrorUnfoldDirective,
} from '@obsidiancodes/ngx-codemirror/language';
import { PlusMinusFolds } from '../../codemirror/demo-fold-gutter';
import { AppTheme } from '../../theme';

const TEMPLATE = `<section class="cart" [class.empty]="items.length === 0">
  <h2>{{ title | uppercase }}</h2>
  <ul>
    <li *ngFor="let item of items; trackBy: byId" (click)="select(item)">
      {{ item.name }}: {{ item.price | currency }}
    </li>
  </ul>
  <footer>
    <button type="button" [disabled]="!items.length" (click)="checkout()">
      Checkout
    </button>
  </footer>
</section>
`;

@Component({
  selector: 'app-language-page',
  imports: [
    NgxCodeMirrorCompletionInfoDirective,
    NgxCodeMirrorEditor,
    NgxCodeMirrorFoldPlaceholderDirective,
    NgxCodeMirrorUnfoldDirective,
    PlusMinusFolds,
  ],
  template: `
    <h2>Language: Angular templates</h2>
    <p>
      <code>&#64;codemirror/lang-angular</code> in <code>route.ts</code>: highlighting, folding (by
      element) and HTML completion come from it. Type <kbd>&lt;</kbd> or an attribute name for
      completion. It predates Angular's <code>&#64;if</code> / <code>&#64;for</code> blocks: those
      show as text.
    </p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="own()" (change)="own.set(!own())" /> own fold placeholder
        and completion box</label
      >
    </div>

    <h3>Route's fold gutter (▾ ▸)</h3>
    <ngx-code-mirror-editor #first="ngxCodeMirror" [doc]="template" aria-label="Angular template">
      @if (own()) {
        <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
          <button class="folded" ngxCodeMirrorUnfold>⋯ {{ lines }} lines</button>
        </ng-template>
        <ng-template ngxCodeMirrorCompletionInfo let-completion>
          <strong>{{ completion.label }}</strong>
          <span class="type">{{ completion.type ?? 'text' }}</span>
        </ng-template>
      }
    </ngx-code-mirror-editor>
    <div class="controls">
      <button type="button" (click)="first.run(foldAll)">Fold all</button>
      <button type="button" (click)="first.run(unfoldAll)">Unfold all</button>
    </div>

    <h3>Same route, this editor's own gutter (− +): <code>FOLD_GUTTER</code> provided again</h3>
    <ngx-code-mirror-editor
      appPlusMinusFolds
      [doc]="template"
      aria-label="Angular template, own gutter"
    >
      @if (own()) {
        <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
          <button class="folded" ngxCodeMirrorUnfold>⋯ {{ lines }} lines</button>
        </ng-template>
      }
    </ngx-code-mirror-editor>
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
    .type {
      margin-left: 6px;
      padding: 0 6px;
      border-radius: 8px;
      background: #1565c0;
      color: #fff;
      font-size: 11px;
    }
  `,
})
export class LanguagePage {
  protected readonly theme = inject(AppTheme);
  protected readonly template = TEMPLATE;
  protected readonly own = signal(true);
  protected readonly foldAll = foldAll;
  protected readonly unfoldAll = unfoldAll;
}
