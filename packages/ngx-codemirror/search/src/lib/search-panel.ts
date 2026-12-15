import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  contentChild,
  forwardRef,
  inject,
  input,
  untracked,
  type Signal,
} from '@angular/core';
import { SearchQuery, getSearchQuery, search, setSearchQuery } from '@codemirror/search';
import { runScopeHandlers, type Command } from '@codemirror/view';
import { CODE_MIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { SEARCH_PANEL, type SearchPanelRef, type SearchQuerySpec } from './search-panel-ref';
import { NgxCodeMirrorSearchInputDirective } from './search-input.directive';

/**
 * The search panel of the editor it is in, instead of CodeMirror's. Opened and closed as CodeMirror's:
 * `openSearchPanel` (Mod-f), `closeSearchPanel` (Escape), `ngxCodeMirrorSearchClose`. Closed and opened
 * again, it is the same component: what it shows stays.
 *
 * Its parts are directives on your own elements. Focused when it opens: the `ngxCodeMirrorSearchInput`.
 *
 * Adds `search()` with its `createPanel`: the rest of `search()`'s options (and `searchKeymap`) stay
 * in your config.
 *
 * @example
 * ```html
 * <ngx-code-mirror-editor [doc]="source()">
 *   <ngx-code-mirror-search-panel top>
 *     <input ngxCodeMirrorSearchInput aria-label="Find" />
 *     <button ngxCodeMirrorSearchNext>Next</button>
 *     <button ngxCodeMirrorSearchPrevious>Previous</button>
 *     <button ngxCodeMirrorSearchClose aria-label="Close">×</button>
 *   </ngx-code-mirror-search-panel>
 * </ngx-code-mirror-editor>
 * ```
 */
@Component({
  selector: 'ngx-code-mirror-search-panel',
  template: '<ng-content />',
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: SEARCH_PANEL, useExisting: forwardRef(() => NgxCodeMirrorSearchPanel) }],
  host: { '(keydown)': 'onKeydown($event)' },
})
export class NgxCodeMirrorSearchPanel implements SearchPanelRef {
  private readonly editor = inject(CODE_MIRROR_EDITOR);

  /** Above the text. Read when the panel opens. */
  readonly top = input(false, { transform: booleanAttribute });

  readonly query: Signal<SearchQuery | undefined> = this.editor.select(getSearchQuery, {
    equal: (a, b) => a.eq(b),
  });

  private readonly searchInput = contentChild(NgxCodeMirrorSearchInputDirective, {
    descendants: true,
    read: ElementRef<HTMLInputElement>,
  });

  constructor() {
    const dom = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    this.editor.extension(
      search({
        createPanel: () => ({
          dom,
          top: untracked(this.top),
          mount: () => {
            const field = untracked(this.searchInput)?.nativeElement;
            field?.focus();
            field?.select();
          },
        }),
      }),
    );
  }

  setQuery(patch: Partial<SearchQuerySpec>): void {
    this.editor.dispatch((state) => {
      const current = getSearchQuery(state);
      const { search, caseSensitive, literal, regexp, replace, wholeWord, test } = current;
      const spec: SearchQuerySpec = {
        search,
        caseSensitive,
        literal,
        regexp,
        replace,
        wholeWord,
        test,
      };
      const query = new SearchQuery({ ...spec, ...patch });
      return query.eq(current) ? {} : { effects: setSearchQuery.of(query) };
    });
  }

  run(command: Command): boolean {
    return this.editor.run(command);
  }

  /** Not `handleKey()` in the binding: Angular cancels an event whose handler returns `false`. */
  protected onKeydown(event: KeyboardEvent): void {
    this.handleKey(event);
  }

  handleKey(event: KeyboardEvent): boolean {
    if (event.defaultPrevented) return true;
    const view = untracked(this.editor.view);
    if (!view || !runScopeHandlers(view, event, 'search-panel')) return false;
    event.preventDefault();
    return true;
  }
}
