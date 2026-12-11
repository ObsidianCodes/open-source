import { Component, computed, inject, signal, viewChild } from "@angular/core";
import { CodeMirrorThemeService } from "@obsidiancodes/ngx-codemirror-theme";
import { NgxCodemirrorDirective, NgxCodemirrorEditor } from "@obsidiancodes/ngx-codemirror-view";
import { NgxCodemirrorField, type CodeMirrorUpdateOn } from "@obsidiancodes/ngx-codemirror-view/field";

const SAMPLE = `// Lint demo: debugger = error, var = warning, TODO = info
function greet(name) {
  var message = 'Hello, ' + name;
  // TODO: localise
  debugger;
  return message;
}
`;

@Component({
  selector: "app-editor-page",
  imports: [NgxCodemirrorEditor, NgxCodemirrorField],
  template: `
    <h2>Editor</h2>
    <p>Config comes from <code>app.config.ts</code> (theme + lint).</p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.theme() }}</button>
      <label><input type="checkbox" [checked]="readonly()" (change)="readonly.set(!readonly())" /> readonly</label>
      <label><input type="checkbox" [checked]="disabled()" (change)="disabled.set(!disabled())" /> disabled</label>
    </div>

    <h3><code>&lt;ngx-codemirror-field&gt;</code>: string value, forms</h3>
    <p>One <code>toString()</code> per emit. <code>updateOn</code> decides when.</p>
    <div class="controls">
      @for (mode of modes; track mode) {
        <label>
          <input type="radio" name="updateOn" [checked]="updateOn() === mode" (change)="updateOn.set(mode)" />
          {{ mode === 'change' || mode === 'blur' ? mode : mode + ' ms' }}
        </label>
      }
      <button type="button" (click)="code.set(sample)">Reset value (in)</button>
      <button type="button" (click)="field()?.flush()">flush()</button>
    </div>

    <ngx-codemirror-field
      [(value)]="code"
      [updateOn]="updateOn()"
      [readonly]="readonly()"
      [disabled]="disabled()"
    />

    <h4>Value (out): {{ emits() }} emits</h4>
    <pre>{{ code() }}</pre>

    <h3><code>&lt;ngx-codemirror-editor&gt;</code>: no value, no string per keystroke</h3>
    <p>
      Content in once (<code>[content]</code>). Live stats read <code>doc()</code> (a <code>Text</code>): no string.
      The text is built only on "Read text".
    </p>

    <ngx-codemirror-editor #plain="ngxCodemirror" [content]="sample" [readonly]="readonly()" [disabled]="disabled()" />

    <div class="controls">
      <span>{{ plain.doc()?.lines ?? 0 }} lines · {{ plain.doc()?.length ?? 0 }} chars</span>
      <button type="button" (click)="readText(plain)">Read text</button>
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
  protected readonly theme = inject(CodeMirrorThemeService);
  protected readonly sample = SAMPLE;
  protected readonly modes: readonly CodeMirrorUpdateOn[] = ["change", "blur", 500];
  protected readonly field = viewChild(NgxCodemirrorField);

  protected readonly code = signal(SAMPLE);
  protected readonly updateOn = signal<CodeMirrorUpdateOn>("change");
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  /** Counts value changes: shows how often a string was built. */
  private emitCount = 0;
  protected readonly emits = computed(() => (this.code(), this.emitCount++));

  protected readonly read = signal("");

  protected readText(editor: NgxCodemirrorDirective): void {
    this.read.set(editor.getText());
  }
}
