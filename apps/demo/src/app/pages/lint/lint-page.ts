import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { diagnosticCount, nextDiagnostic, openLintPanel } from '@codemirror/lint';
import { CODE_MIRROR_EDITOR, NgxCodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
import { NgxCodeMirrorLintMessageDirective } from '@obsidiancodes/ngx-codemirror/lint';
import { LINT_SAMPLE } from '../../codemirror/demo-lint';
import { AppTheme } from '../../theme';

@Component({
  selector: 'app-lint-page',
  imports: [NgxCodeMirrorEditor, NgxCodeMirrorLintMessageDirective],
  template: `
    <h2>Lint</h2>
    <p>
      Linter (<code>DEMO_LINT</code> token), <code>lintGutter()</code>, <code>lintKeymap</code>:
      <code>route.ts</code>. Hover a squiggle or a gutter marker; <kbd>Mod-Shift-m</kbd> opens the
      panel.
    </p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="own()" (change)="own.set(!own())" /> own message template
        (<code>&#64;if</code>: applies from the next lint run)</label
      >
    </div>

    <ngx-code-mirror-editor #editor="ngxCodeMirror" [doc]="sample" aria-label="Linted editor">
      @if (own()) {
        <ng-template ngxCodeMirrorLintMessage let-diagnostic>
          <span class="message" [class]="diagnostic.severity">
            <b>{{ diagnostic.severity }}</b> {{ diagnostic.message }}
            <small>{{ diagnostic.from }}–{{ diagnostic.to }}</small>
          </span>
        </ng-template>
      }
    </ngx-code-mirror-editor>

    <div class="controls">
      <span>{{ count() }} diagnostics</span>
      <button type="button" (click)="editor.run(openPanel)">Open lint panel</button>
      <button type="button" (click)="editor.run(next)">Next diagnostic</button>
      <button type="button" (click)="editor.open(sample)">Reload sample</button>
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
    .message b {
      text-transform: uppercase;
      font-size: 11px;
    }
    .message small {
      opacity: 0.6;
    }
    .error b {
      color: #c62828;
    }
    .warning b {
      color: #b26a00;
    }
    .info b {
      color: #1565c0;
    }
  `,
})
export class LintPage {
  protected readonly theme = inject(AppTheme);
  protected readonly sample = LINT_SAMPLE;
  protected readonly own = signal(true);
  protected readonly openPanel = openLintPanel;
  protected readonly next = nextDiagnostic;
  private readonly editor = viewChild.required(CODE_MIRROR_EDITOR);
  private readonly diagnostics = computed(() => this.editor().select(diagnosticCount));
  protected readonly count = computed(() => this.diagnostics()() ?? 0);
}
