import { Directive, computed, inject } from '@angular/core';
import { SEARCH_PANEL } from './search-panel-ref';

/** A checkbox in an `<ngx-code-mirror-search-panel>`: match whole words only. */
@Directive({
  selector: 'input[ngxCodeMirrorSearchWholeWord]',
  host: { type: 'checkbox', '[checked]': 'checked()', '(change)': 'onChange($event)' },
})
export class NgxCodeMirrorSearchWholeWordDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected readonly checked = computed(() => this.panel.query()?.wholeWord ?? false);

  protected onChange(event: Event): void {
    this.panel.setQuery({ wholeWord: (event.target as HTMLInputElement).checked });
  }
}
