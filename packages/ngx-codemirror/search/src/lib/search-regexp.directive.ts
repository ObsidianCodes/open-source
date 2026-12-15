import { Directive, computed, inject } from '@angular/core';
import { SEARCH_PANEL } from './search-panel-ref';

/** A checkbox in an `<ngx-code-mirror-search-panel>`: the text to find is a regular expression. */
@Directive({
  selector: 'input[ngxCodeMirrorSearchRegexp]',
  host: { type: 'checkbox', '[checked]': 'checked()', '(change)': 'onChange($event)' },
})
export class NgxCodeMirrorSearchRegexpDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected readonly checked = computed(() => this.panel.query()?.regexp ?? false);

  protected onChange(event: Event): void {
    this.panel.setQuery({ regexp: (event.target as HTMLInputElement).checked });
  }
}
