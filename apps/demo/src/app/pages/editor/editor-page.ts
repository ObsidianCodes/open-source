import { Component, inject, signal } from "@angular/core";
import { CodeMirrorThemeService } from "@obsidiancodes/ngx-codemirror-theme";
import { NgxCodemirror } from "@obsidiancodes/ngx-codemirror-view";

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
  imports: [NgxCodemirror],
  template: `
    <h2>Editor</h2>
    <p>Config comes from <code>app.config.ts</code> (theme + lint). The page only binds <code>[(value)]</code>.</p>

    <ngx-codemirror [(value)]="code" [readonly]="readonly()" [disabled]="disabled()" />

    <div class="controls">
      <button type="button" (click)="code.set(sample)">Reset value (in)</button>
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.theme() }}</button>
      <label><input type="checkbox" [checked]="readonly()" (change)="readonly.set(!readonly())" /> readonly</label>
      <label><input type="checkbox" [checked]="disabled()" (change)="disabled.set(!disabled())" /> disabled</label>
    </div>

    <h3>Value (out)</h3>
    <pre>{{ code() }}</pre>
  `,
  styles: `
    .controls {
      display: flex;
      gap: 16px;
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
  protected readonly code = signal(SAMPLE);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
}
