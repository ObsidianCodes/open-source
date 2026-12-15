import type { ComponentRef, Renderer2 } from '@angular/core';
import { selectedCompletion, type Completion } from '@codemirror/autocomplete';
import { Direction, type EditorView, type PluginValue, type Rect } from '@codemirror/view';

/** Marks our box: CodeMirror's own is hidden while it exists. */
export const INFO_CLASS = 'ngx-code-mirror-completion-info';
/** On CodeMirror's completion list while there is a `ngxCodeMirrorCompletionInfo`. */
export const OWN_INFO_CLASS = 'ngx-code-mirror-own-completion-info';
/** CodeMirror's, for the box's width. */
const INFO_WIDTH = 400;
/** CodeMirror's, for a box below or above a narrow list. */
const INFO_MARGIN = 30;

/** What `EditorView.requestMeasure()` takes: not exported by CodeMirror. */
interface MeasureRequest<T> {
  readonly key: unknown;
  read(view: EditorView): T;
  write(measure: T, view: EditorView): void;
}

/** Where the box goes, as CodeMirror's `positionInfo` gives it. */
interface InfoPosition {
  readonly style: string;
  readonly class: string;
}

/** The completion list's elements for the selected completion. */
interface Selected {
  readonly completion: Completion;
  readonly option: HTMLElement;
  readonly tooltip: HTMLElement;
}

let nextId = 0;

/**
 * The selected completion's box, in CodeMirror's completion list, made the way CodeMirror makes its
 * own: same classes and place, so themes style it. For every completion, not only those with `info`.
 */
export class CompletionInfoPane implements PluginValue {
  private readonly box: HTMLElement;
  private shown: Selected | null = null;
  private rendered: ComponentRef<unknown> | null = null;
  private unlistenScroll: (() => void) | null = null;

  /** After CodeMirror has drawn the list: the selected row is in the DOM. */
  private readonly syncRequest: MeasureRequest<Selected | null> = {
    key: this,
    read: () => this.readSelected(),
    write: (selected) => this.show(selected),
  };
  private readonly placeRequest: MeasureRequest<InfoPosition | null> = {
    key: `${INFO_CLASS}-place`,
    read: () => this.measure(),
    write: (position) => this.place(position),
  };

  constructor(
    private readonly view: EditorView,
    private readonly renderer: Renderer2,
    private readonly render: (completion: Completion) => ComponentRef<unknown>,
  ) {
    this.box = renderer.createElement('div');
    renderer.setAttribute(this.box, 'id', `${INFO_CLASS}-${nextId++}`);
    renderer.setAttribute(this.box, 'class', `cm-tooltip cm-completionInfo ${INFO_CLASS}`);
    view.requestMeasure(this.syncRequest);
  }

  update(): void {
    this.view.requestMeasure(this.syncRequest);
  }

  destroy(): void {
    this.hide();
  }

  private readSelected(): Selected | null {
    const completion = selectedCompletion(this.view.state);
    // CodeMirror names the selected row on the editable element, wherever the list is.
    const id = this.view.contentDOM.getAttribute('aria-activedescendant');
    const option = id ? (this.view.root as Document | ShadowRoot).getElementById(id) : null;
    const tooltip = option?.closest<HTMLElement>('.cm-tooltip-autocomplete');
    return completion && option && tooltip ? { completion, option, tooltip } : null;
  }

  private show(selected: Selected | null): void {
    if (!selected) {
      this.hide();
      return;
    }
    const { completion, option, tooltip } = selected;
    if (completion !== this.shown?.completion || tooltip !== this.shown.tooltip) {
      this.rendered?.destroy();
      this.rendered = this.render(completion);
      this.renderer.appendChild(this.box, this.rendered.location.nativeElement);
      this.renderer.appendChild(tooltip, this.box);
    }
    if (option !== this.shown?.option) {
      this.renderer.setAttribute(option, 'aria-describedby', this.box.id);
      // The list scrolls under the box: it follows the row.
      this.unlistenScroll?.();
      this.unlistenScroll = this.renderer.listen(option.parentElement ?? option, 'scroll', () =>
        this.view.requestMeasure(this.placeRequest),
      );
    }
    this.shown = selected;
    this.view.requestMeasure(this.placeRequest);
  }

  private hide(): void {
    this.rendered?.destroy();
    this.rendered = null;
    this.unlistenScroll?.();
    this.unlistenScroll = null;
    this.shown = null;
    this.box.remove();
  }

  /** CodeMirror's `defaultPositionInfo`: beside the list, or below / above it when there is no room. */
  private measure(): InfoPosition | null {
    if (!this.shown) return null;
    const { option, tooltip } = this.shown;
    const list = tooltip.getBoundingClientRect();
    const selected = option.getBoundingClientRect();
    const info = this.box.getBoundingClientRect();
    const root = tooltip.ownerDocument.documentElement;
    const space: Rect = { left: 0, top: 0, right: root.clientWidth, bottom: root.clientHeight };
    // The row is scrolled out of the list.
    if (
      selected.top > Math.min(space.bottom, list.bottom) - 10 ||
      selected.bottom < Math.max(space.top, list.top) + 10
    ) {
      return null;
    }

    const rtl = this.view.textDirection === Direction.RTL;
    let left = rtl;
    let narrow = false;
    let side = 'top';
    let offset: number;
    let maxWidth: number;
    const spaceLeft = list.left - space.left;
    const spaceRight = space.right - list.right;
    const infoWidth = info.right - info.left;
    const infoHeight = info.bottom - info.top;
    if (left && spaceLeft < Math.min(infoWidth, spaceRight)) left = false;
    else if (!left && spaceRight < Math.min(infoWidth, spaceLeft)) left = true;
    if (infoWidth <= (left ? spaceLeft : spaceRight)) {
      offset = Math.max(space.top, Math.min(selected.top, space.bottom - infoHeight)) - list.top;
      maxWidth = Math.min(INFO_WIDTH, left ? spaceLeft : spaceRight);
    } else {
      narrow = true;
      maxWidth = Math.min(INFO_WIDTH, (rtl ? list.right : space.right - list.left) - INFO_MARGIN);
      const spaceBelow = space.bottom - list.bottom;
      if (spaceBelow >= infoHeight || spaceBelow > list.top) {
        offset = selected.bottom - list.top;
      } else {
        side = 'bottom';
        offset = list.bottom - selected.top;
      }
    }
    const scaleY = (list.bottom - list.top) / tooltip.offsetHeight;
    const scaleX = (list.right - list.left) / tooltip.offsetWidth;
    const placement = narrow ? (rtl ? 'left-narrow' : 'right-narrow') : left ? 'left' : 'right';
    return {
      style: `${side}: ${offset / scaleY}px; max-width: ${maxWidth / scaleX}px`,
      class: `cm-completionInfo-${placement}`,
    };
  }

  private place(position: InfoPosition | null): void {
    this.renderer.setAttribute(this.box, 'style', position?.style ?? 'top: -1e6px');
    this.renderer.setAttribute(
      this.box,
      'class',
      `cm-tooltip cm-completionInfo ${INFO_CLASS} ${position?.class ?? ''}`.trim(),
    );
  }
}
