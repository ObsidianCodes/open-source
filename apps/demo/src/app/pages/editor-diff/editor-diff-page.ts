import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-editor-diff-page',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <h2>Diff editor</h2>
    <nav class="variants">
      <a routerLink="../unified" routerLinkActive="active">Unified</a>
      <a routerLink="../split" routerLinkActive="active">Split</a>
    </nav>
    <p>Not wired yet. Waits for <code>&lt;ngx-codemirror-diff&gt;</code> in ngx-codemirror-diff.</p>
  `,
  styles: `
    .variants {
      display: flex;
      gap: 12px;
      margin: 8px 0;
    }
    .variants a.active {
      font-weight: 600;
    }
  `,
})
export class EditorDiffPage {}
