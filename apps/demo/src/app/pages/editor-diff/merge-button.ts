import { Component, computed, inject, input } from '@angular/core';
import type { CodeMirrorMergeControl } from '@obsidiancodes/ngx-codemirror-diff';
import { NgxUnifiedDiff } from '@obsidiancodes/ngx-codemirror-diff/unified';

/**
 * Demo accept/reject control: a plain Angular component, rendered by the diff in each chunk.
 * Injects the editor's own `NgxUnifiedDiff` (element injector) to show how many changes are left.
 */
@Component({
  selector: 'app-merge-button',
  template: `
    <button type="button" class="control" [class.reject]="type() === 'reject'" [title]="title()" (mousedown)="action()($event)">
      <span class="icon" aria-hidden="true">{{ type() === 'accept' ? '✓' : '↺' }}</span>
      {{ type() === 'accept' ? 'Keep' : 'Undo' }}
    </button>
  `,
  // `:host .control`: beats @codemirror/merge's own rule for buttons in a deleted chunk
  // (`.ͼ1 .cm-deletedChunk button`: no border, white text), which applies to these buttons too.
  styles: `
    :host .control {
      --tone: #1a7f37;
      --tint: #dafbe1;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin: 2px 0 2px 4px;
      padding: 1px 8px;
      border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
      border-radius: 999px;
      background: var(--tint);
      color: var(--tone);
      font: 500 11px/18px system-ui, sans-serif;
      cursor: pointer;
      transition: background 120ms, color 120ms, border-color 120ms;
    }
    :host .control.reject {
      --tone: #cf222e;
      --tint: #ffebe9;
    }
    :host .control:hover {
      background: var(--tone);
      border-color: var(--tone);
      color: #fff;
    }
    :host .control:focus-visible {
      outline: 2px solid var(--tone);
      outline-offset: 1px;
    }
    .icon {
      font-weight: 700;
    }

    /* Dark editor theme: the core sets data-ngx-cm-theme on .cm-editor. */
    :host-context([data-ngx-cm-theme='dark']) .control {
      --tone: #3fb950;
      --tint: #12261e;
    }
    :host-context([data-ngx-cm-theme='dark']) .control.reject {
      --tone: #f85149;
      --tint: #2d1214;
    }
    :host-context([data-ngx-cm-theme='dark']) .control:hover {
      color: #0d1117;
    }
  `,
})
export class MergeButton implements CodeMirrorMergeControl {
  readonly type = input.required<'accept' | 'reject'>();
  readonly action = input.required<(event: MouseEvent) => void>();

  private readonly diff = inject(NgxUnifiedDiff);
  protected readonly title = computed(
    () => `${this.type() === 'accept' ? 'Keep this change' : 'Undo this change'} (${this.diff.chunks().length} left)`,
  );
}
