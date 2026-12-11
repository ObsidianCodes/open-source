import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { CodeMirrorThemeService } from '@obsidiancodes/ngx-codemirror-theme';
import { NgxCodemirrorField } from '@obsidiancodes/ngx-codemirror-view/field';
import { JsLintDemo } from './js-lint';

const SAMPLE = `// Mock JS lint: var = warning, == = error, console.log = info, TODO = hint
var count = 1;
if (count == 1) console.log(count);
// TODO: strict mode shows this squiggle
undefinedThing();
`;

@Component({
  selector: 'app-editor-linter-page',
  imports: [NgxCodemirrorField, RouterLink, RouterLinkActive],
  template: `
    <h2>Editor linter</h2>
    <nav class="variants">
      <a routerLink="../full" routerLinkActive="active">Full</a>
      <a routerLink="../defaults" routerLinkActive="active">Defaults</a>
      <a routerLink="../classes" routerLinkActive="active">Classes</a>
      <a routerLink="../functions" routerLinkActive="active">Functions</a>
      <a routerLink="../bare" routerLinkActive="active">Bare</a>
      <a routerLink="../push-only" routerLinkActive="active">Push only</a>
    </nav>
    <p>{{ description }} Config: <code>route.ts</code>.</p>

    <ngx-codemirror-field [(value)]="code" />

    <div class="controls">
      <button type="button" (click)="code.set(sample)">Reset</button>
      <button type="button" (click)="lint.forceLint()">Force lint</button>
      <button type="button" (click)="lint.pushServerDiagnostic()">Push server diagnostic</button>
      <button type="button" (click)="lint.openPanel()">Open panel</button>
      <button type="button" (click)="lint.closePanel()">Close panel</button>
      <button type="button" (click)="lint.previous()">Previous</button>
      <button type="button" (click)="lint.next()">Next</button>
      <label><input type="checkbox" [checked]="lint.strict()" (change)="lint.toggleStrict()" /> strict (hints)</label>
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.theme() }}</button>
    </div>

    @if (lint.lastCommand(); as command) {
      <p>Last key command (via DI): <strong>{{ command }}</strong></p>
    }

    <h3>Diagnostics ({{ lint.count() }})</h3>
    <ul>
      @for (d of lint.diagnostics(); track $index) {
        <li>
          <span class="sev" [attr.data-sev]="d.severity">{{ d.severity }}</span>
          {{ d.message }} <small>{{ d.source }} · {{ d.from }}–{{ d.to }}</small>
        </li>
      } @empty {
        <li>None.</li>
      }
    </ul>
  `,
  styles: `
    .variants {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 8px 0;
    }
    .variants a.active {
      font-weight: 600;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      align-items: center;
      margin: 12px 0;
    }
    .sev {
      display: inline-block;
      min-width: 64px;
      font-weight: 600;
    }
    .sev[data-sev='error'] { color: #d11; }
    .sev[data-sev='warning'] { color: #c80; }
    .sev[data-sev='info'] { color: #27c; }
    .sev[data-sev='hint'] { color: #888; }
  `,
})
export class EditorLinterPage {
  protected readonly theme = inject(CodeMirrorThemeService);
  protected readonly lint = inject(JsLintDemo);
  /** This variant's description, from its route `data`. Each variant is its own route, so the page is recreated. */
  protected readonly description: string = inject(ActivatedRoute).snapshot.data['description'] ?? '';
  protected readonly sample = SAMPLE;
  protected readonly code = signal(SAMPLE);
}
