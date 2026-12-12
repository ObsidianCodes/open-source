import {
  DestroyRef,
  Directive,
  ViewContainerRef,
  computed,
  contentChild,
  inject,
  untracked,
  type EmbeddedViewRef,
  type Signal,
  type TemplateRef,
} from '@angular/core';
import type { Extension } from '@codemirror/state';
import { EditorView, ViewPlugin } from '@codemirror/view';
import type { CodeMirrorMergeControlType, ɵMergeControlsRenderer as MergeControlsRenderer } from '@obsidiancodes/ngx-codemirror-diff';
import { NgxUnifiedDiffAccept } from './diff-accept.directive';
import { NgxUnifiedDiffReject } from './diff-reject.directive';

/** CodeMirror's accept / reject handler for one chunk. */
type MergeControlAction = Parameters<MergeControlsRenderer>[1];

type ControlTemplates = Readonly<Record<CodeMirrorMergeControlType, TemplateRef<void>>>;

/**
 * One control. `node`: what the chunk's DOM holds now, the template's button (on the page) or a
 * comment standing in for it (off the page). Weak: when CodeMirror drops the chunk, the slot goes.
 */
interface Slot {
  node: WeakRef<ChildNode>;
  /** The template the renderer was built from (this control's type): a rebuild brings a new renderer. */
  readonly template: TemplateRef<void>;
  /** CodeMirror's accept / reject for this chunk. */
  readonly action: MergeControlAction;
  view: EmbeddedViewRef<void> | null;
}

/**
 * Host directive of `NgxUnifiedDiffEditor`: renders the `*ngxUnifiedDiffAccept` / `*ngxUnifiedDiffReject`
 * buttons (inside the editor element) as CodeMirror's merge controls. Without them: no renderer
 * (CodeMirror's own buttons).
 *
 * The button itself goes into the chunk (no wrapper), with CodeMirror's action on `mousedown`, as
 * CodeMirror does for its own buttons. Views are created in this element's `ViewContainerRef`:
 * change-detected with the editor, destroyed with it at the latest (nodes moved, as CDK portals do).
 *
 * CodeMirror caches each chunk's DOM: a chunk scrolled out of view leaves the page, and the same DOM
 * comes back with it. So a view lives while its chunk is on the page:
 * - on the page: the button (created from the template in place of the comment);
 * - off the page: the view is destroyed, an empty comment holds its place in the cached DOM.
 * The renderer starts each control as that comment. Checked after each editor update (scroll
 * included) and once at start.
 */
@Directive()
export class DiffControls {
  private readonly accept = contentChild(NgxUnifiedDiffAccept);
  private readonly reject = contentChild(NgxUnifiedDiffReject);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly slots = new Set<Slot>();

  /**
   * For `unifiedMergeView({ mergeControls })`. Stable while the templates are the same. `undefined`
   * without them. Both or neither: CodeMirror's renderer draws both controls.
   */
  readonly renderer: Signal<MergeControlsRenderer | undefined> = computed(() => {
    const accept = this.accept()?.template;
    const reject = this.reject()?.template;
    if (!accept && !reject) return undefined;
    if (!accept || !reject) {
      throw new Error('ngxUnifiedDiff: give both `*ngxUnifiedDiffAccept` and `*ngxUnifiedDiffReject` buttons, or neither.');
    }
    return this.createRenderer({ accept, reject });
  });

  /** Keeps views in step with the DOM. Goes with every build; no slots, nothing to do. */
  readonly extension: Extension = [
    // After each update: CodeMirror has synced its DOM (doc change, new chunk, scroll).
    EditorView.updateListener.of(() => this.sync()),
    // At start (and after a reconfigure): no update yet, the first controls are already drawn.
    ViewPlugin.define(() => {
      queueMicrotask(() => this.sync());
      return {};
    }),
  ];

  protected readonly destroyViews = inject(DestroyRef).onDestroy(() => this.destroyAll());

  /** Destroys every view: a rebuild draws every chunk again. */
  destroyAll(): void {
    for (const slot of this.slots) slot.view?.destroy();
    this.slots.clear();
  }

  private createRenderer(templates: ControlTemplates): MergeControlsRenderer {
    return (type, action) => {
      const placeholder = document.createComment('');
      this.slots.add({ node: new WeakRef(placeholder), template: templates[type], action, view: null });
      // CodeMirror's signature wants an element; a comment is a valid child where it goes.
      return placeholder as unknown as HTMLElement;
    };
  }

  /** Untracked: CodeMirror may run it inside an effect's dispatch (a rebuild); views read signals. */
  private sync(): void {
    untracked(() => this.syncSlots());
  }

  private syncSlots(): void {
    for (const slot of this.slots) {
      const node = slot.node.deref();
      if (!node) {
        // Collected: CodeMirror dropped the chunk. Its view was destroyed when it left the page.
        this.slots.delete(slot);
      } else if (node.isConnected && !slot.view) {
        const view = this.viewContainer.createEmbeddedView(slot.template);
        const button = controlButton(view);
        button.addEventListener('mousedown', slot.action);
        node.replaceWith(button);
        // Rendered now, not on the next change detection: CodeMirror has already drawn the chunk.
        view.detectChanges();
        slot.node = new WeakRef(button);
        slot.view = view;
      } else if (!node.isConnected && slot.view) {
        const placeholder = document.createComment('');
        node.replaceWith(placeholder);
        slot.view.destroy();
        slot.node = new WeakRef(placeholder);
        slot.view = null;
      }
    }
  }
}

/** The template's one root node, a `<button>`: what CodeMirror puts in the chunk. */
function controlButton(view: EmbeddedViewRef<void>): HTMLButtonElement {
  const [root, ...rest] = view.rootNodes;
  if (rest.length > 0 || !(root instanceof HTMLButtonElement)) {
    view.destroy();
    throw new Error('ngxUnifiedDiff: `*ngxUnifiedDiffAccept` / `*ngxUnifiedDiffReject` go on a `<button>` (one root element).');
  }
  return root;
}
