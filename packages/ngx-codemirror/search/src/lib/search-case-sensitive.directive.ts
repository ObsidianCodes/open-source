import { Directive, computed, inject } from '@angular/core';
import { SEARCH_PANEL } from './search-panel-ref';

/** A checkbox in an `<ngx-code-mirror-search-panel>`: match case. */
@Directive({
  selector: 'input[ngxCodeMirrorSearchCaseSensitive]',
  host: { type: 'checkbox', '[checked]': 'checked()', '(change)': 'onChange($event)' },
})
export class NgxCodeMirrorSearchCaseSensitiveDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected readonly checked = computed(() => this.panel.query()?.caseSensitive ?? false);

  protected onChange(event: Event): void {
    this.panel.setQuery({ caseSensitive: (event.target as HTMLInputElement).checked });
  }
}
