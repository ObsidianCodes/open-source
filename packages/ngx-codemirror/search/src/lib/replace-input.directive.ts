import { Directive, computed, inject } from '@angular/core';
import { replaceNext } from '@codemirror/search';
import { SEARCH_PANEL } from './search-panel-ref';

/** The replacement text, in an `<ngx-code-mirror-search-panel>`. Enter: replace the next match. */
@Directive({
  selector: 'input[ngxCodeMirrorReplaceInput]',
  host: {
    '[value]': 'value()',
    '(input)': 'onInput($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class NgxCodeMirrorReplaceInputDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected readonly value = computed(() => this.panel.query()?.replace ?? '');

  protected onInput(event: Event): void {
    this.panel.setQuery({ replace: (event.target as HTMLInputElement).value });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.panel.handleKey(event) || event.key !== 'Enter') return;
    event.preventDefault();
    this.panel.run(replaceNext);
  }
}
