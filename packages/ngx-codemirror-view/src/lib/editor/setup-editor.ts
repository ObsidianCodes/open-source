import { ElementRef, afterNextRender, effect, inject, type Signal } from '@angular/core';
import { CodeMirrorEditorService } from '@obsidiancodes/ngx-codemirror';

/** What {@link ɵsetupEditor} reads from the component. */
export interface ɵEditorSetup {
  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;
}

/**
 * Internal: what every editor component does. Mounts the component's own
 * `CodeMirrorEditorService` into the host after render, and follows `disabled` / `readonly`.
 * Call it in an injection context (a field initializer), after the inputs it reads.
 *
 * Exported (`ɵ`) only for this package's entry points (`/field`). Not public API.
 */
export function ɵsetupEditor({ disabled, readonly }: ɵEditorSetup): CodeMirrorEditorService {
  const editor = inject(CodeMirrorEditorService);
  const host = inject<ElementRef<HTMLElement>>(ElementRef);
  afterNextRender(() => editor.mount({ parent: host.nativeElement }));
  // Each effect also tracks the editor's view signal, so it reruns once mounted.
  effect(() => editor.setEditable(!disabled()));
  effect(() => editor.setReadOnly(readonly()));
  return editor;
}
