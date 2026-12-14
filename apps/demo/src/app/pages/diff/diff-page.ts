import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { goToNextChunk, goToPreviousChunk } from '@codemirror/merge';
import { NgxCodeMirrorPanel } from '@obsidiancodes/ngx-codemirror';
import {
  NgxCodeMirrorRevertControlDirective,
  NgxCodeMirrorSplitDiffEditor,
  NgxCodeMirrorSplitDocDirective,
  NgxCodeMirrorSplitOriginalDirective,
} from '@obsidiancodes/ngx-codemirror/diff/split';
import {
  NgxCodeMirrorAcceptChunkDirective,
  NgxCodeMirrorChunkControlsDirective,
  NgxCodeMirrorRejectChunkDirective,
  NgxCodeMirrorUnifiedDiffEditor,
} from '@obsidiancodes/ngx-codemirror/diff/unified';
import { AppTheme } from '../../theme';

const UNCHANGED = Array.from({ length: 14 }, (_, i) => `const unchanged${i} = ${i};`).join('\n');

const FILES = [
  {
    original: `function total(items) {\n  var sum = 0;\n  return sum;\n}\n\n${UNCHANGED}\n\nexport { total };\n`,
    doc: `function total(items) {\n  let sum = 0;\n  return sum;\n}\n\n${UNCHANGED}\n\nexport { total, unchanged0 };\n`,
  },
  {
    original: `# Notes\n\n${UNCHANGED}\n\nold ending\n`,
    doc: `# Release notes\n\n${UNCHANGED}\n\nnew ending\n`,
  },
];

@Component({
  selector: 'app-diff-page',
  imports: [
    NgxCodeMirrorAcceptChunkDirective,
    NgxCodeMirrorChunkControlsDirective,
    NgxCodeMirrorPanel,
    NgxCodeMirrorRejectChunkDirective,
    NgxCodeMirrorRevertControlDirective,
    NgxCodeMirrorSplitDiffEditor,
    NgxCodeMirrorSplitDocDirective,
    NgxCodeMirrorSplitOriginalDirective,
    NgxCodeMirrorUnifiedDiffEditor,
  ],
  template: `
    <h2>Diff</h2>
    <p>
      Two components, same inputs, swapped with <code>&#64;if</code>. Options:
      <code>route.ts</code>.
    </p>

    <div class="controls">
      <label
        ><input type="checkbox" [checked]="split()" (change)="split.set(!split())" /> split</label
      >
      <label
        ><input type="checkbox" [checked]="custom()" (change)="custom.set(!custom())" /> own
        controls</label
      >
      <label
        ><input type="checkbox" [checked]="readonly()" (change)="readonly.set(!readonly())" />
        readonly</label
      >
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
    </div>

    @if (split()) {
      <ngx-code-mirror-split-diff-editor
        class="split"
        [original]="original()"
        [doc]="doc()"
        [readonly]="readonly()"
        aria-label="After"
        original-aria-label="Before"
      >
        <ngx-code-mirror-split-original
          ><ngx-code-mirror-panel top>Before</ngx-code-mirror-panel></ngx-code-mirror-split-original
        >
        <ngx-code-mirror-split-doc
          ><ngx-code-mirror-panel top
            >After: {{ chunks() }} changes</ngx-code-mirror-panel
          ></ngx-code-mirror-split-doc
        >
        @if (custom()) {
          <ng-template ngxCodeMirrorRevertControl let-direction>
            <button type="button" aria-label="Revert this change">
              {{ direction === 'a-to-b' ? '»' : '«' }}
            </button>
          </ng-template>
        }
      </ngx-code-mirror-split-diff-editor>
    } @else {
      <ngx-code-mirror-unified-diff-editor
        [original]="original()"
        [doc]="doc()"
        [readonly]="readonly()"
        aria-label="Changes"
      >
        <ngx-code-mirror-panel>
          {{ chunks() }} changes left
          <button ngxCodeMirrorAcceptChunk>Accept at cursor</button>
          <button ngxCodeMirrorRejectChunk>Reject at cursor</button>
        </ngx-code-mirror-panel>
        @if (custom()) {
          <ng-template ngxCodeMirrorChunkControls>
            <span class="count">{{ chunks() }} left</span>
            <button ngxCodeMirrorAcceptChunk>Keep</button>
            <button ngxCodeMirrorRejectChunk>Undo</button>
          </ng-template>
        }
      </ngx-code-mirror-unified-diff-editor>
    }

    <div class="controls">
      <button type="button" (click)="diff().run(previous)">↑ Previous</button>
      <button type="button" (click)="diff().run(next)">↓ Next</button>
      <button type="button" (click)="openOther()">Open other file</button>
      <button type="button" (click)="original.set(original() + '// another original\\n')">
        Change original only
      </button>
      <button
        type="button"
        (click)="read.set({ original: diff().getOriginal(), doc: diff().getText() })"
      >
        Read
      </button>
    </div>
    @if (read(); as texts) {
      <div class="texts">
        <pre>{{ texts.original }}</pre>
        <pre>{{ texts.doc }}</pre>
      </div>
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
    .split {
      height: 320px;
    }
    .texts {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    pre {
      background: #f6f6f6;
      padding: 12px;
      border-radius: 4px;
      overflow: auto;
    }
  `,
})
export class DiffPage {
  protected readonly theme = inject(AppTheme);
  protected readonly split = signal(false);
  protected readonly custom = signal(true);
  protected readonly readonly = signal(false);

  private file = 0;
  /** The texts as loaded: the editors never write here. */
  protected readonly original = signal(FILES[0].original);
  protected readonly doc = signal(FILES[0].doc);
  protected readonly read = signal<{ original: string; doc: string } | null>(null);

  private readonly unifiedDiff = viewChild(NgxCodeMirrorUnifiedDiffEditor);
  private readonly splitDiff = viewChild(NgxCodeMirrorSplitDiffEditor);
  /** Whichever is shown: both have the same methods. */
  protected readonly diff = computed(() => (this.splitDiff() ?? this.unifiedDiff())!);
  protected readonly chunks = computed(
    () => (this.splitDiff() ?? this.unifiedDiff())?.chunks().length ?? 0,
  );

  protected readonly next = goToNextChunk;
  protected readonly previous = goToPreviousChunk;

  protected openOther(): void {
    this.file = (this.file + 1) % FILES.length;
    this.original.set(FILES[this.file].original);
    this.doc.set(FILES[this.file].doc);
  }
}
