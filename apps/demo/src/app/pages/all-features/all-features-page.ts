import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { redo, undo } from '@codemirror/commands';
import { diagnosticCount, openLintPanel } from '@codemirror/lint';
import { goToNextChunk } from '@codemirror/merge';
import { openSearchPanel } from '@codemirror/search';
import {
  CODE_MIRROR_EDITOR,
  NgxCodeMirrorEditor,
  NgxCodeMirrorHoverTooltipDirective,
  NgxCodeMirrorPanel,
  NgxCodeMirrorPanelContent,
  NgxCodeMirrorPanelFooter,
  NgxCodeMirrorPanelHeader,
  NgxCodeMirrorPlaceholder,
} from '@obsidiancodes/ngx-codemirror';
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
import {
  NgxCodeMirrorCompletionInfoDirective,
  NgxCodeMirrorCompletionOptionDirective,
} from '@obsidiancodes/ngx-codemirror/autocomplete';
import { NgxCodeMirrorField } from '@obsidiancodes/ngx-codemirror/forms';
import {
  NgxCodeMirrorFoldPlaceholderDirective,
  NgxCodeMirrorUnfoldDirective,
} from '@obsidiancodes/ngx-codemirror/language';
import { NgxCodeMirrorLintMessageDirective } from '@obsidiancodes/ngx-codemirror/lint';
import { LINT_SAMPLE } from '../../codemirror/demo-lint';
import { DemoSearchPanel } from '../../codemirror/demo-search-panel';
import { AppTheme } from '../../theme';

const UNCHANGED = Array.from({ length: 12 }, (_, i) => `const unchanged${i} = ${i};`).join('\n');
const ORIGINAL = `function total(items) {\n  let sum = 0;\n  return sum;\n}\n\n${UNCHANGED}\n\nexport { total };\n`;
const CHANGED = `function total(items) {\n  var sum = 0; // TODO: reduce\n  return sum;\n}\n\n${UNCHANGED}\n\nexport { total, unchanged0 };\n`;

@Component({
  selector: 'app-all-features-page',
  imports: [
    DemoSearchPanel,
    FormField,
    NgxCodeMirrorAcceptChunkDirective,
    NgxCodeMirrorChunkControlsDirective,
    NgxCodeMirrorCompletionInfoDirective,
    NgxCodeMirrorCompletionOptionDirective,
    NgxCodeMirrorEditor,
    NgxCodeMirrorField,
    NgxCodeMirrorFoldPlaceholderDirective,
    NgxCodeMirrorHoverTooltipDirective,
    NgxCodeMirrorLintMessageDirective,
    NgxCodeMirrorPanel,
    NgxCodeMirrorPanelContent,
    NgxCodeMirrorPanelFooter,
    NgxCodeMirrorPanelHeader,
    NgxCodeMirrorPlaceholder,
    NgxCodeMirrorRejectChunkDirective,
    NgxCodeMirrorRevertControlDirective,
    NgxCodeMirrorSplitDiffEditor,
    NgxCodeMirrorSplitDocDirective,
    NgxCodeMirrorSplitOriginalDirective,
    NgxCodeMirrorUnfoldDirective,
    NgxCodeMirrorUnifiedDiffEditor,
  ],
  template: `
    <h2>All features</h2>
    <p>
      Every entry point on one page. Config: <code>route.ts</code> (lint, search keys, diff options)
      on top of <code>app.config.ts</code>. In any editor: <kbd>Mod-f</kbd> search,
      <kbd>Mod-Shift-m</kbd> lint panel, <kbd>Ctrl-Space</kbd> completion,
      <kbd>Ctrl-Shift-[</kbd> fold.
    </p>
    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="readonly()" (change)="readonly.set(!readonly())" />
        readonly</label
      >
    </div>

    <h3>Editor: panel, placeholder, hover, search, lint message, completion, fold placeholder</h3>
    <ngx-code-mirror-editor
      #editor="ngxCodeMirror"
      [doc]="sample"
      [readonly]="readonly()"
      aria-label="Editor"
    >
      <ngx-code-mirror-panel>
        <ngx-code-mirror-panel-header><strong>Status</strong></ngx-code-mirror-panel-header>
        <ngx-code-mirror-panel-content
          >{{ editor.doc()?.lines }} lines ·
          {{ diagnostics() }} diagnostics</ngx-code-mirror-panel-content
        >
        <ngx-code-mirror-panel-footer>
          <button type="button" (click)="editor.run(undo)">Undo</button>
          <button type="button" (click)="editor.run(redo)">Redo</button>
          <button type="button" (click)="editor.run(openSearch)">Search</button>
          <button type="button" (click)="editor.run(openLint)">Problems</button>
        </ngx-code-mirror-panel-footer>
      </ngx-code-mirror-panel>
      <ngx-code-mirror-placeholder>Empty: type <b>something</b></ngx-code-mirror-placeholder>
      <ng-template ngxCodeMirrorHoverTooltip let-word>{{ word.text }}</ng-template>
      <app-demo-search-panel />
      <ng-template ngxCodeMirrorLintMessage let-diagnostic>
        <b>{{ diagnostic.severity }}</b> {{ diagnostic.message }}
      </ng-template>
      <ng-template ngxCodeMirrorCompletionInfo let-completion>
        <strong>{{ completion.label }}</strong> {{ completion.detail }}
      </ng-template>
      <ng-template ngxCodeMirrorCompletionOption [position]="90" let-completion>
        @if (completion.boost) {
          <span>★</span>
        }
      </ng-template>
      <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
        <button ngxCodeMirrorUnfold>⋯ {{ lines }} lines</button>
      </ng-template>
    </ngx-code-mirror-editor>
    <div class="controls">
      <button type="button" (click)="editor.open('')">New file</button>
      <button type="button" (click)="editor.open(sample)">Reload sample</button>
    </div>

    <h3>Form field: search and lint too</h3>
    <ngx-code-mirror-field [formField]="form.code" aria-label="Field">
      <app-demo-search-panel />
      <ng-template ngxCodeMirrorLintMessage let-diagnostic>
        <i>{{ diagnostic.message }}</i>
      </ng-template>
    </ngx-code-mirror-field>
    <pre>{{ model().code }}</pre>

    <h3>Unified diff: chunk controls, search, lint message</h3>
    <ngx-code-mirror-unified-diff-editor
      #unified="ngxCodeMirrorUnifiedDiff"
      [original]="original"
      [doc]="changed"
      [readonly]="readonly()"
      aria-label="Changes"
    >
      <ngx-code-mirror-panel>
        {{ unified.chunks().length }} changes left
        <button type="button" (click)="unified.run(nextChunk)">Next</button>
        <button ngxCodeMirrorAcceptChunk>Accept at cursor</button>
      </ngx-code-mirror-panel>
      <ng-template ngxCodeMirrorChunkControls>
        <button ngxCodeMirrorAcceptChunk>Keep</button>
        <button ngxCodeMirrorRejectChunk>Undo</button>
      </ng-template>
      <app-demo-search-panel />
      <ng-template ngxCodeMirrorLintMessage let-diagnostic>
        <b>{{ diagnostic.severity }}</b> {{ diagnostic.message }}
      </ng-template>
    </ngx-code-mirror-unified-diff-editor>

    <h3>Split diff: revert control, search and lint per side</h3>
    <ngx-code-mirror-split-diff-editor
      #split="ngxCodeMirrorSplitDiff"
      class="split"
      [original]="original"
      [doc]="changed"
      [readonly]="readonly()"
      aria-label="After"
      original-aria-label="Before"
    >
      <ngx-code-mirror-split-original>
        <ngx-code-mirror-panel top>Before</ngx-code-mirror-panel>
        <app-demo-search-panel />
      </ngx-code-mirror-split-original>
      <ngx-code-mirror-split-doc>
        <ngx-code-mirror-panel top
          >After: {{ split.chunks().length }} changes</ngx-code-mirror-panel
        >
        <app-demo-search-panel />
        <ng-template ngxCodeMirrorLintMessage let-diagnostic>
          <b>{{ diagnostic.severity }}</b> {{ diagnostic.message }}
        </ng-template>
      </ngx-code-mirror-split-doc>
      <ng-template ngxCodeMirrorRevertControl let-direction>
        <button type="button" aria-label="Revert this change">
          {{ direction === 'a-to-b' ? '»' : '«' }}
        </button>
      </ng-template>
    </ngx-code-mirror-split-diff-editor>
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
    pre {
      background: #f6f6f6;
      padding: 12px;
      border-radius: 4px;
      overflow: auto;
    }
  `,
})
export class AllFeaturesPage {
  protected readonly theme = inject(AppTheme);
  protected readonly sample = LINT_SAMPLE;
  protected readonly original = ORIGINAL;
  protected readonly changed = CHANGED;
  protected readonly readonly = signal(false);

  protected readonly model = signal({ code: 'var x = 1; // TODO' });
  protected readonly form = form(this.model, (path) => required(path.code));

  protected readonly undo = undo;
  protected readonly redo = redo;
  protected readonly openSearch = openSearchPanel;
  protected readonly openLint = openLintPanel;
  protected readonly nextChunk = goToNextChunk;

  private readonly editor = viewChild.required(CODE_MIRROR_EDITOR);
  private readonly diagnosticCount = computed(() => this.editor().select(diagnosticCount));
  protected readonly diagnostics = computed(() => this.diagnosticCount()() ?? 0);
}
