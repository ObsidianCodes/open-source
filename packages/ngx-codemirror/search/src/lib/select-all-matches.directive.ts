import { Directive, inject } from '@angular/core';
import { selectMatches } from '@codemirror/search';
import { COMMAND_HOST, SEARCH_PANEL } from './search-panel-ref';

/** A button in an `<ngx-code-mirror-search-panel>`. Selects every match: one cursor each. */
@Directive({ selector: 'button[ngxCodeMirrorSelectAllMatches]', host: COMMAND_HOST })
export class NgxCodeMirrorSelectAllMatchesDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected run(): void {
    this.panel.run(selectMatches);
  }
}
