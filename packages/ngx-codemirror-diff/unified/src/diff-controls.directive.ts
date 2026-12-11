import { DestroyRef, Directive, ViewContainerRef, inject, inputBinding, type ComponentRef } from '@angular/core';
import type { Extension } from '@codemirror/state';
import { EditorView, ViewPlugin } from '@codemirror/view';
import { ɵCODEMIRROR_DIFF_CONFIG, type CodeMirrorMergeControl } from '@obsidiancodes/ngx-codemirror-diff';

/** CodeMirror's `mergeControls` function shape. */
type MergeControlsRenderer = (type: 'accept' | 'reject', action: (event: MouseEvent) => void) => HTMLElement;

/** What one control needs to be created again. Keyed by its placeholder, weakly. */
interface ControlParams {
  readonly type: 'accept' | 'reject';
  readonly action: (event: MouseEvent) => void;
}

/** One control. The placeholder is held weakly: when CodeMirror drops it, the slot goes. */
interface Slot {
  readonly placeholder: WeakRef<HTMLElement>;
  ref: ComponentRef<CodeMirrorMergeControl> | null;
}

/**
 * Host directive of `NgxUnifiedDiff`: renders the `useDiffMergeControls()` component as
 * CodeMirror's merge controls. Without one: no renderer, no extension (CodeMirror's own buttons).
 *
 * Created in this element's `ViewContainerRef`: part of the editor's view hierarchy, so it is
 * change-detected with it, and destroyed with it. Injector: the editor element's (it can inject
 * `NgxUnifiedDiff`, or what's provided around the editor). The container inserts it next to
 * the editor; its host element is then moved into CodeMirror (as Angular CDK portals do).
 *
 * CodeMirror wants an element right away and caches it: a chunk scrolled out of view loses
 * its DOM, and gets the same element back when it returns. So the renderer returns a placeholder,
 * and the component lives while the placeholder is on the page:
 * - on the page, no component: created (inputs `type`, `action`);
 * - off the page, with a component: destroyed. Back on the page later: created again.
 * Checked after each editor update (scroll included) and once at start.
 */
@Directive()
export class DiffControls {
  private readonly component = inject(ɵCODEMIRROR_DIFF_CONFIG).mergeControlsComponent;
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly slots = new Set<Slot>();
  private readonly params = new WeakMap<HTMLElement, ControlParams>();

  /** For `unifiedMergeView({ mergeControls })`. Stable. `undefined` without `useDiffMergeControls()`. */
  readonly renderer: MergeControlsRenderer | undefined = this.component
    ? (type, action) => {
        const placeholder = document.createElement('span');
        placeholder.className = 'ngx-cm-merge-control';
        placeholder.style.display = 'contents';
        this.params.set(placeholder, { type, action });
        this.slots.add({ placeholder: new WeakRef(placeholder), ref: null });
        return placeholder;
      }
    : undefined;

  /** Keeps components in step with the DOM. Goes next to `unifiedMergeView()`. */
  readonly extension: Extension = this.component
    ? [
        // After each update: CodeMirror has synced its DOM (doc change, new chunk, scroll).
        EditorView.updateListener.of(() => this.sync()),
        // At start (and after a reconfigure): no update yet, the first controls are already drawn.
        ViewPlugin.define(() => {
          queueMicrotask(() => this.sync());
          return {};
        }),
      ]
    : [];

  protected readonly destroyComponents = inject(DestroyRef).onDestroy(() => this.destroyAll());

  /** Destroys every component: a rebuild draws every chunk again. */
  destroyAll(): void {
    for (const slot of this.slots) slot.ref?.destroy();
    this.slots.clear();
  }

  private sync(): void {
    for (const slot of this.slots) {
      const placeholder = slot.placeholder.deref();
      if (!placeholder) {
        // Collected: CodeMirror dropped the chunk. Its component was destroyed when it left the page.
        this.slots.delete(slot);
      } else if (placeholder.isConnected && !slot.ref) {
        slot.ref = this.create(placeholder);
      } else if (!placeholder.isConnected && slot.ref) {
        slot.ref.destroy();
        slot.ref = null;
      }
    }
  }

  private create(placeholder: HTMLElement): ComponentRef<CodeMirrorMergeControl> {
    const { type, action } = this.params.get(placeholder)!;
    // `injector`: the editor element's own. The default is the container's parent injector (the element
    // around the editor), where the diff directive and the editor's providers are not visible.
    const ref = this.viewContainer.createComponent(this.component!, {
      injector: this.viewContainer.injector,
      bindings: [inputBinding('type', () => type), inputBinding('action', () => action)],
    });
    placeholder.appendChild(ref.location.nativeElement);
    // Rendered now, not on the next change detection: CodeMirror has already drawn the chunk.
    ref.changeDetectorRef.detectChanges();
    return ref;
  }
}
