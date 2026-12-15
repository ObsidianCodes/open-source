import { Directive, inject } from '@angular/core';
import { closeSearchPanel } from '@codemirror/search';
import { COMMAND_HOST, SEARCH_PANEL } from './search-panel-ref';

/** A button in an `<ngx-code-mirror-search-panel>`. Closes the panel. Focus goes back to the editor. */
@Directive({ selector: 'button[ngxCodeMirrorSearchClose]', host: COMMAND_HOST })
export class NgxCodeMirrorSearchCloseDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected run(): void {
    this.panel.run(closeSearchPanel);
  }
}
