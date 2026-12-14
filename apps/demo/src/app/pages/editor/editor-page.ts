import { Component, computed, inject, signal, viewChild } from '@angular/core';
import {
  FormField,
  debounce,
  disabled,
  form,
  maxLength,
  readonly,
  required,
} from '@angular/forms/signals';
import { redo, undo, undoDepth } from '@codemirror/commands';
import type { EditorView } from '@codemirror/view';
import {
  CODEMIRROR_EDITOR,
  NgxCodeMirrorEditor,
  NgxCodeMirrorHoverTooltipDirective,
  NgxCodeMirrorPanel,
  NgxCodeMirrorPanelContent,
  NgxCodeMirrorPanelHeader,
  NgxCodeMirrorPlaceholder,
  type CodeMirrorHover,
} from '@obsidiancodes/ngx-codemirror';
import { NgxCodeMirrorField } from '@obsidiancodes/ngx-codemirror/forms';
import { AppTheme } from '../../theme';

const SAMPLE = `// Sample
function greet(name) {
  var message = 'Hello, ' + name;
  // TODO: localise
  debugger;
  return message;
}
`;

@Component({
  selector: 'app-editor-page',
  imports: [
    FormField,
    NgxCodeMirrorEditor,
    NgxCodeMirrorField,
    NgxCodeMirrorHoverTooltipDirective,
    NgxCodeMirrorPanel,
    NgxCodeMirrorPanelContent,
    NgxCodeMirrorPanelHeader,
    NgxCodeMirrorPlaceholder,
  ],
  template: `
    <h2>Editor</h2>
    <p>Config comes from <code>app.config.ts</code> (extensions + theme).</p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="readonly()" (change)="readonly.set(!readonly())" />
        readonly</label
      >
      <label
        ><input type="checkbox" [checked]="disabled()" (change)="disabled.set(!disabled())" />
        disabled (field)</label
      >
    </div>

    <h3><code>&lt;ngx-code-mirror-field&gt;</code>: string value, signal forms</h3>
    <p>
      Required, at most 300 characters, written to the form after 300 ms or on blur
      (<code>debounce()</code>).
    </p>

    <ngx-code-mirror-field [formField]="form.code" aria-label="Code" />

    <div class="controls">
      <button type="button" (click)="form.code().value.set(sample)">Set value</button>
      <button type="button" (click)="form.code().value.set('')">Clear</button>
      <button type="button" (click)="form.code().focusBoundControl()">Focus</button>
      <span
        >{{ form.code().touched() ? 'touched' : 'untouched' }} ·
        {{ form.code().valid() ? 'valid' : 'invalid' }}</span
      >
      @for (error of form.code().errors(); track error) {
        <strong>{{ error.message }}</strong>
      }
    </div>
    <pre>{{ model().code }}</pre>

    <h3><code>&lt;ngx-code-mirror-editor&gt;</code>: no value, no string per keystroke</h3>
    <p>
      Opens <code>[doc]</code>, never writes back. Live stats read <code>doc()</code> (a
      <code>Text</code>): no string. The text is built only on "Read text".
    </p>

    <ngx-code-mirror-editor
      #plain="ngxCodeMirror"
      [doc]="source()"
      [readonly]="readonly()"
      aria-label="Plain editor"
    >
      @if (stats()) {
        <ngx-code-mirror-panel>
          <ngx-code-mirror-panel-header><strong>Stats</strong></ngx-code-mirror-panel-header>
          <ngx-code-mirror-panel-content
            >{{ plain.doc()?.lines }} lines ·
            {{ plain.doc()?.length }} chars</ngx-code-mirror-panel-content
          >
        </ngx-code-mirror-panel>
      }
      <ngx-code-mirror-placeholder>Empty: type <b>something</b></ngx-code-mirror-placeholder>
      <ng-template [ngxCodeMirrorHoverTooltip]="wordAt" let-word
        >{{ word.text }}: {{ word.text.length }} letters</ng-template
      >
    </ngx-code-mirror-editor>

    <div class="controls">
      <button type="button" [disabled]="!canUndo()" (click)="plain.run(undo)">Undo</button>
      <button type="button" (click)="plain.run(redo)">Redo</button>
      <button type="button" (click)="source.set(source() === sample ? other : sample)">
        Open other file
      </button>
      <button type="button" (click)="plain.open('')">New file</button>
      <label
        ><input type="checkbox" [checked]="stats()" (change)="stats.set(!stats())" /> stats
        panel</label
      >
      <button type="button" (click)="read.set(plain.getText())">Read text</button>
    </div>
    @if (read(); as text) {
      <pre>{{ text }}</pre>
    }
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      align-items: center;
      margin: 12px 0;
    }
    pre {
      background: #f6f6f6;
      padding: 12px;
      border-radius: 4px;
      overflow: auto;
    }
  `,
})
export class EditorPage {
  protected readonly theme = inject(AppTheme);
  protected readonly sample = SAMPLE;
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);

  protected readonly model = signal({ code: SAMPLE });
  protected readonly form = form(this.model, (path) => {
    required(path.code, { message: 'Required.' });
    maxLength(path.code, 300, { message: 'At most 300 characters.' });
    debounce(path.code, 300);
    disabled(path.code, () => this.disabled());
    readonly(path.code, () => this.readonly());
  });

  protected readonly read = signal('');

  /** The text as loaded: the editor never writes here. */
  protected readonly source = signal(SAMPLE);
  protected readonly other = '// Another file: undo starts over.\nexport const answer = 42;\n';
  protected readonly stats = signal(true);
  protected readonly undo = undo;
  protected readonly redo = redo;
  private readonly plain = viewChild.required(CODEMIRROR_EDITOR);
  private readonly undoCount = computed(() => this.plain().select((state) => undoDepth(state)));
  protected readonly canUndo = computed(() => (this.undoCount()() ?? 0) > 0);

  /** Any word under the pointer. */
  protected readonly wordAt = (
    view: EditorView,
    pos: number,
  ): CodeMirrorHover<{ text: string }> | null => {
    const word = view.state.wordAt(pos);
    return (
      word && {
        pos: word.from,
        end: word.to,
        data: { text: view.state.sliceDoc(word.from, word.to) },
      }
    );
  };
}
