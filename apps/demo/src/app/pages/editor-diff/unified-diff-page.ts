import { Component, computed, inject, signal } from '@angular/core';
import { acceptChunk, goToNextChunk, goToPreviousChunk, rejectChunk } from '@codemirror/merge';
import type { EditorView } from '@codemirror/view';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { NgxUnifiedDiffEditor, NgxUnifiedDiffAccept, NgxUnifiedDiffReject } from '@obsidiancodes/ngx-codemirror-diff/unified';
import { CodeMirrorThemeService } from '@obsidiancodes/ngx-codemirror-theme';
import { NgxCodemirrorEditor } from '@obsidiancodes/ngx-codemirror-view';

const ORIGINAL = `function total(items) {
  var sum = 0;
  for (var i = 0; i < items.length; i++) {
    sum += items[i].price;
  }
  return sum;
}

// Unchanged block: collapses (withDiffConfig collapseUnchanged)
function a() {}
function b() {}
function c() {}
function d() {}
function e() {}
function f() {}

export { total };
`;

const MODIFIED = `function total(items) {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}

// Unchanged block: collapses (withDiffConfig collapseUnchanged)
function a() {}
function b() {}
function c() {}
function d() {}
function e() {}
function f() {}

export { total, a };
`;

/** A third text, to push a new original from outside. */
const OTHER_ORIGINAL = ORIGINAL.replace('return sum;', 'return Math.round(sum);');

@Component({
  selector: 'app-unified-diff-page',
  imports: [NgxCodemirrorEditor, NgxUnifiedDiffEditor, NgxUnifiedDiffAccept, NgxUnifiedDiffReject, RouterLink, RouterLinkActive],
  template: `
    <h2>Diff editor</h2>
    <nav class="variants">
      <a routerLink="../unified" routerLinkActive="active">Unified</a>
      <a routerLink="../split" routerLinkActive="active">Split</a>
    </nav>
    <p>{{ description }} Config: <code>route.ts</code>.</p>

    <ngx-codemirror-editor
      [content]="code"
      [ngxUnifiedDiff]="original"
      [ngxUnifiedDiffOptions]="options()"
      [ngxUnifiedDiffEnabled]="diffEnabled()"
      #diff="ngxUnifiedDiff"
      #editor="ngxCodemirror"
    >
      <!-- Accept/reject: plain buttons, stamped per chunk. The diff runs on their mousedown: no handler here. Styles: styles.css. -->
      <button type="button" class="demo-merge" [title]="'Keep this change (' + diff.chunks().length + ' left)'" *ngxUnifiedDiffAccept>✓ Keep</button>
      <button type="button" class="demo-merge reject" [title]="'Undo this change (' + diff.chunks().length + ' left)'" *ngxUnifiedDiffReject>↺ Undo</button>
    </ngx-codemirror-editor>

    <div class="controls">
      <span>CodeMirror commands via <code>run()</code>:</span>
      <button type="button" (click)="editor.run(previous)">↑ Previous change</button>
      <button type="button" (click)="editor.run(next)">↓ Next change</button>
      <button type="button" (click)="editor.run(accept)">Accept at cursor</button>
      <button type="button" (click)="editor.run(reject)">Reject at cursor</button>
    </div>

    <div class="controls">
      <label><input type="checkbox" [checked]="diffEnabled()" (change)="diffEnabled.set(!diffEnabled())" /> <strong>diff</strong> (off: plain editor, same instance)</label>
      <label><input type="checkbox" [checked]="mergeControls()" (change)="mergeControls.set(!mergeControls())" /> accept/reject buttons</label>
      <label><input type="checkbox" [checked]="allowInlineDiffs()" (change)="allowInlineDiffs.set(!allowInlineDiffs())" /> inline diffs</label>
      <label><input type="checkbox" [checked]="highlightChanges()" (change)="highlightChanges.set(!highlightChanges())" /> highlight changes</label>
      <label><input type="checkbox" [checked]="gutter()" (change)="gutter.set(!gutter())" /> gutter</label>
    </div>
    <div class="controls">
      <button type="button" (click)="editor.setDoc(code); diff.setOriginal(original)">Reset</button>
      <button type="button" (click)="diff.setOriginal(otherOriginal)">Push new original</button>
      <button type="button" (click)="editor.setDoc(diff.original())">Value = original (no changes)</button>
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.theme() }}</button>
    </div>

    <h3>Chunks ({{ diff.chunks().length }})</h3>
    <ul>
      @for (chunk of diff.chunks(); track $index) {
        <li>original {{ chunk.fromA }}–{{ chunk.toA }} → value {{ chunk.fromB }}–{{ chunk.toB }}</li>
      } @empty {
        <li>None.</li>
      }
    </ul>

    <div class="controls">
      <span>No string per keystroke: value {{ editor.doc()?.length ?? 0 }} chars.</span>
      <button type="button" (click)="read.set({ original: diff.getOriginal(), value: editor.getText() })">Read texts</button>
    </div>
    <div class="sides">
      <section>
        <h3>original (accept changes it: <code>getOriginal()</code>)</h3>
        <pre>{{ read().original }}</pre>
      </section>
      <section>
        <h3>value (reject changes it: <code>getText()</code>)</h3>
        <pre>{{ read().value }}</pre>
      </section>
    </div>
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
    .sides {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    pre {
      margin: 0;
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-family: var(--demo-mono);
      font-size: 12px;
      overflow: auto;
    }
  `,
})
export class UnifiedDiffPage {
  protected readonly theme = inject(CodeMirrorThemeService);
  /** This variant's description, from its route `data`. */
  protected readonly description: string = inject(ActivatedRoute).snapshot.data['description'] ?? '';
  protected readonly otherOriginal = OTHER_ORIGINAL;

  // @codemirror/merge commands as they are, run through run(). Focus first: commands act at the cursor.
  protected readonly previous = (view: EditorView) => (view.focus(), goToPreviousChunk(view));
  protected readonly next = (view: EditorView) => (view.focus(), goToNextChunk(view));
  protected readonly accept = (view: EditorView) => acceptChunk(view);
  protected readonly reject = (view: EditorView) => rejectChunk(view);

  /** Loaded once by the inputs. Later loads (reset, push) are imperative: `setDoc()`, `setOriginal()`. */
  protected readonly code = MODIFIED;
  protected readonly original = ORIGINAL;
  /** Last read of both texts: strings built on click, not per keystroke. */
  protected readonly read = signal({ original: '', value: '' });

  protected readonly diffEnabled = signal(true);
  protected readonly mergeControls = signal(true);
  protected readonly allowInlineDiffs = signal(false);
  protected readonly highlightChanges = signal(false);
  protected readonly gutter = signal(true);

  /** Per-instance options, over the route's withDiffConfig() defaults. */
  protected readonly options = computed(() => ({
    mergeControls: this.mergeControls(),
    allowInlineDiffs: this.allowInlineDiffs(),
    highlightChanges: this.highlightChanges(),
    gutter: this.gutter(),
  }));
}
