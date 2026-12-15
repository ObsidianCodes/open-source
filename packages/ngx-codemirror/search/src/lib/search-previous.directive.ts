import { Directive, inject } from '@angular/core';
import { findPrevious } from '@codemirror/search';
import { COMMAND_HOST, SEARCH_PANEL } from './search-panel-ref';

/** A button in an `<ngx-code-mirror-search-panel>`. Selects the previous match, from the cursor. Wraps around at the start. */
@Directive({ selector: 'button[ngxCodeMirrorSearchPrevious]', host: COMMAND_HOST })
export class NgxCodeMirrorSearchPreviousDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected run(): void {
    this.panel.run(findPrevious);
  }
}
