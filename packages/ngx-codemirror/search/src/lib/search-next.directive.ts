import { Directive, inject } from '@angular/core';
import { findNext } from '@codemirror/search';
import { COMMAND_HOST, SEARCH_PANEL } from './search-panel-ref';

/** A button in an `<ngx-code-mirror-search-panel>`. Selects the next match, from the cursor. Wraps around at the end. */
@Directive({ selector: 'button[ngxCodeMirrorSearchNext]', host: COMMAND_HOST })
export class NgxCodeMirrorSearchNextDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected run(): void {
    this.panel.run(findNext);
  }
}
