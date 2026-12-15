import { Component, inject, signal } from '@angular/core';
import { startCompletion } from '@codemirror/autocomplete';
import { NgxCodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
import {
  NgxCodeMirrorCompletionInfoDirective,
  NgxCodeMirrorCompletionOptionDirective,
} from '@obsidiancodes/ngx-codemirror/autocomplete';
import { COMPLETION_SAMPLE } from '../../codemirror/demo-completion';
import { AppTheme } from '../../theme';

@Component({
  selector: 'app-autocomplete-page',
  imports: [
    NgxCodeMirrorCompletionInfoDirective,
    NgxCodeMirrorCompletionOptionDirective,
    NgxCodeMirrorEditor,
  ],
  template: `
    <h2>Autocomplete</h2>
    <p>
      <code>autocompletion()</code> with a word list: <code>route.ts</code>. Type in the function
      body, or press <kbd>Ctrl-Space</kbd>.
    </p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="info()" (change)="info.set(!info())" /> own info box
        (off: CodeMirror's, only for words with <code>info</code>)</label
      >
      <label
        ><input type="checkbox" [checked]="option()" (change)="option.set(!option())" /> own row
        content (shows from the next list)</label
      >
    </div>

    <ngx-code-mirror-editor #editor="ngxCodeMirror" [doc]="sample" aria-label="Completing editor">
      @if (info()) {
        <ng-template ngxCodeMirrorCompletionInfo let-completion>
          <div class="info">
            <strong>{{ completion.label }}</strong>
            <span class="type">{{ completion.type ?? 'text' }}</span>
            @if (completion.detail) {
              <code>{{ completion.detail }}</code>
            }
            <p>{{ completion.info ?? 'No native info: shown by the template only.' }}</p>
          </div>
        </ng-template>
      }
      @if (option()) {
        <ng-template ngxCodeMirrorCompletionOption [position]="90" let-completion>
          @if (completion.boost) {
            <span class="star" title="Boosted">★</span>
          }
        </ng-template>
      }
    </ngx-code-mirror-editor>

    <div class="controls">
      <button type="button" (click)="editor.run(start)">Start completion</button>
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
    .info {
      font:
        13px system-ui,
        sans-serif;
    }
    .info .type {
      margin-left: 6px;
      padding: 0 6px;
      border-radius: 8px;
      background: #1565c0;
      color: #fff;
      font-size: 11px;
    }
    .info p {
      margin: 4px 0 0;
    }
    .star {
      margin-left: 8px;
      color: #b26a00;
    }
  `,
})
export class AutocompletePage {
  protected readonly theme = inject(AppTheme);
  protected readonly sample = COMPLETION_SAMPLE;
  protected readonly info = signal(true);
  protected readonly option = signal(true);
  protected readonly start = startCompletion;
}
