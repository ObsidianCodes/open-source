import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { goToNextChunk, goToPreviousChunk, type MergeConfig } from '@codemirror/merge';
import type { EditorView } from '@codemirror/view';
import { NgxSplitDiffEditor, NgxSplitDiffRevert, NgxSplitDiffValue } from '@obsidiancodes/ngx-codemirror-diff/split';
import { LineNumbers } from '../../codemirror/line-numbers.directive';
import { CodeMirrorThemeService } from '@obsidiancodes/ngx-codemirror-theme';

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

@Component({
  selector: 'app-split-diff-page',
  imports: [NgxSplitDiffEditor, NgxSplitDiffRevert, NgxSplitDiffValue, LineNumbers, RouterLink, RouterLinkActive],
  template: `
    <h2>Diff editor</h2>
    <nav class="variants">
      <a routerLink="../unified" routerLinkActive="active">Unified</a>
      <a routerLink="../split" routerLinkActive="active">Split</a>
    </nav>
    <p>{{ description }} Config: <code>route.ts</code>.</p>

    <div class="controls">
      <label>
        <input type="checkbox" [checked]="orientation() === 'b-a'" (change)="flipOrientation()" />
        value on the left (orientation b-a)
      </label>
      <label>
        revert arrows
        <select (change)="revert.set($any($event.target).value)">
          <option value="a-to-b" [selected]="revert() === 'a-to-b'">original → value</option>
          <option value="b-to-a" [selected]="revert() === 'b-to-a'">value → original</option>
          <option value="" [selected]="revert() === ''">none</option>
        </select>
      </label>
      <label><input type="checkbox" [checked]="highlightChanges()" (change)="highlightChanges.set(!highlightChanges())" /> highlight changes</label>
      <label><input type="checkbox" [checked]="valueLineNumbers()" (change)="valueLineNumbers.set(!valueLineNumbers())" /> line numbers on the value only (per-side directive)</label>
      <label><input type="checkbox" [checked]="customRevert()" (change)="customRevert.set(!customRevert())" /> custom revert arrow (template)</label>
      <label><input type="checkbox" [checked]="originalReadonly()" (change)="originalReadonly.set(!originalReadonly())" /> original read-only</label>
    </div>

    <ngx-codemirror-split-diff-editor
      #split="ngxSplitDiff"
      class="split"
      [original]="original"
      [value]="code"
      [options]="options()"
      [originalReadonly]="originalReadonly()"
    >
      <!-- Per-side features: this side is CODEMIRROR_EDITOR, so any feature directive targets it alone. -->
      @if (valueLineNumbers()) {
        <ngx-codemirror-split-value appLineNumbers />
      }
      @if (customRevert()) {
        <button type="button" class="revert" [title]="direction === 'a-to-b' ? 'Copy original over' : 'Copy value over'" *ngxSplitDiffRevert="let direction">
          {{ direction === 'a-to-b' ? '»' : '«' }}
        </button>
      }
    </ngx-codemirror-split-diff-editor>

    <div class="controls">
      <span>{{ split.chunks().length }} changes</span>
      <button type="button" (click)="split.run(previous)">↑ Previous change</button>
      <button type="button" (click)="split.run(next)">↓ Next change</button>
      <button type="button" (click)="split.setDoc(original, 'a'); split.setDoc(code)">Reset</button>
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.theme() }}</button>
    </div>

    <div class="controls">
      <span>No string per keystroke: original {{ split.docA()?.length ?? 0 }} chars, value {{ split.docB()?.length ?? 0 }} chars.</span>
      <button type="button" (click)="read.set({ original: split.getText('a'), value: split.getText('b') })">Read texts</button>
    </div>
    <div class="sides">
      <section>
        <h3>original (<code>getText('a')</code>)</h3>
        <pre>{{ read().original }}</pre>
      </section>
      <section>
        <h3>value (<code>getText('b')</code>)</h3>
        <pre>{{ read().value }}</pre>
      </section>
    </div>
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
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      align-items: center;
      margin: 12px 0;
    }
    .revert {
      color: #0969da;
      font-weight: 700;
    }
    .split {
      height: 420px;
      border: 1px solid #ccc;
      border-radius: 4px;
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
export class SplitDiffPage {
  protected readonly theme = inject(CodeMirrorThemeService);
  /** This variant's description, from its route `data`. */
  protected readonly description: string = inject(ActivatedRoute).snapshot.data['description'] ?? '';

  /** Loaded once by the inputs. Later loads (reset) are imperative: `setDoc()`. */
  protected readonly original = ORIGINAL;
  protected readonly code = MODIFIED;
  protected readonly customRevert = signal(true);
  protected readonly valueLineNumbers = signal(true);
  /** Last read of both texts: strings built on click, not per keystroke. */
  protected readonly read = signal({ original: '', value: '' });

  protected readonly orientation = signal<NonNullable<MergeConfig['orientation']>>('a-b');
  protected readonly revert = signal<NonNullable<MergeConfig['revertControls']> | ''>('a-to-b');
  protected readonly highlightChanges = signal(true);
  protected readonly originalReadonly = signal(true);

  /** Per-instance options, over the route's withDiffConfig(). Changes reconfigure: the editors stay. */
  protected readonly options = computed(
    (): MergeConfig => ({
      orientation: this.orientation(),
      revertControls: this.revert() || undefined,
      highlightChanges: this.highlightChanges(),
    }),
  );

  // @codemirror/merge commands as they are, run on the value editor (b) by split.run().
  protected readonly previous = (view: EditorView) => (view.focus(), goToPreviousChunk(view));
  protected readonly next = (view: EditorView) => (view.focus(), goToNextChunk(view));

  protected flipOrientation(): void {
    this.orientation.update((o) => (o === 'a-b' ? 'b-a' : 'a-b'));
  }
}
