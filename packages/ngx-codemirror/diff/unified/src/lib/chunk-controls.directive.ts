import {
  DestroyRef,
  Directive,
  Injector,
  RendererFactory2,
  inject,
  untracked,
  type ComponentRef,
} from '@angular/core';
import type { Extension } from '@codemirror/state';
import { EditorView, ViewPlugin } from '@codemirror/view';
import { ɵTemplateRendererDirective } from '@obsidiancodes/ngx-codemirror';
import { CHUNK_ACTIONS, type ChunkActions } from './chunk-actions';

/** One change's controls. `element` is in CodeMirror's DOM for the change, and empty while that is off the page. */
interface Slot {
  /** Weak: when CodeMirror drops the change's DOM, the slot goes. */
  readonly element: WeakRef<HTMLElement>;
  readonly actions: ChunkActions;
  rendered: ComponentRef<unknown> | null;
}

/**
 * Controls on each change of a unified diff, instead of CodeMirror's buttons.
 *
 * CodeMirror styles buttons there (`.cm-deletedChunk button`: white text, no border): start your
 * selectors with `.cm-editor .cm-chunkButtons` to win.
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorChunkControls>
 *   <button ngxCodeMirrorAcceptChunk>Keep</button>
 *   <button ngxCodeMirrorRejectChunk>Undo</button>
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorChunkControls]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorChunkControlsDirective {
  /** Not `Renderer2`: that is the surrounding component's, and its scoped styles would reach our elements. */
  private readonly ren2Fac = inject(RendererFactory2).createRenderer(null, null);
  private readonly templateRenderer = inject<ɵTemplateRendererDirective<void>>(
    ɵTemplateRendererDirective,
  );
  private readonly injector = inject(Injector);
  private readonly slots = new Set<Slot>();

  /**
   * CodeMirror keeps a change's DOM when it scrolls away, and puts the same one back. So the template
   * is rendered when the DOM comes on the page, and destroyed when it leaves: checked after each update.
   */
  readonly extension: Extension = [
    EditorView.updateListener.of(() => this.sync()),
    // No update for what is drawn first.
    ViewPlugin.define(() => {
      queueMicrotask(() => this.sync());
      return {};
    }),
  ];

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const slot of this.slots) slot.rendered?.destroy();
      this.slots.clear();
    });
  }

  /** For `mergeControls`. CodeMirror calls it for accept, then for reject: one template has both. */
  createRenderer(): (
    type: 'accept' | 'reject',
    action: (event: MouseEvent) => void,
  ) => HTMLElement {
    let accept: (event: MouseEvent) => void;
    return (type, action) => {
      const element = this.ren2Fac.createElement('span') as HTMLElement;
      if (type === 'accept') {
        accept = action;
      } else {
        const actions = { accept, reject: action } as ChunkActions;
        this.slots.add({ element: new WeakRef(element), actions, rendered: null });
      }
      return element;
    };
  }

  /** Untracked: CodeMirror may update inside an effect. */
  private sync(): void {
    untracked(() => {
      for (const slot of this.slots) {
        const element = slot.element.deref();
        if (element?.isConnected) {
          if (!slot.rendered) {
            slot.rendered = this.render(slot.actions);
            this.ren2Fac.appendChild(element, slot.rendered.location.nativeElement);
          }
        } else {
          slot.rendered?.destroy();
          slot.rendered = null;
          if (!element) this.slots.delete(slot);
        }
      }
    });
  }

  private render(actions: ChunkActions): ComponentRef<unknown> {
    const injector = Injector.create({
      parent: this.injector,
      providers: [{ provide: CHUNK_ACTIONS, useValue: actions }],
    });
    return this.templateRenderer.render(undefined, injector);
  }
}
