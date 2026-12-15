import { Directive, computed, inject } from '@angular/core';
import { findNext, findPrevious } from '@codemirror/search';
import { SEARCH_PANEL } from './search-panel-ref';

/**
 * The text to find, in an `<ngx-code-mirror-search-panel>`. Focused when the panel opens.
 * Enter: next match. Shift-Enter: previous.
 */
@Directive({
  selector: 'input[ngxCodeMirrorSearchInput]',
  host: {
    // CodeMirror's openSearchPanel focuses the panel's element with this attribute.
    'main-field': 'true',
    '[value]': 'value()',
    '(input)': 'onInput($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class NgxCodeMirrorSearchInputDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected readonly value = computed(() => this.panel.query()?.search ?? '');

  protected onInput(event: Event): void {
    this.panel.setQuery({ search: (event.target as HTMLInputElement).value });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.panel.handleKey(event) || event.key !== 'Enter') return;
    event.preventDefault();
    this.panel.run(event.shiftKey ? findPrevious : findNext);
  }
}
