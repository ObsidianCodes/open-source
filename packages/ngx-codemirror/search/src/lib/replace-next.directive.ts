import { Directive, inject } from '@angular/core';
import { replaceNext } from '@codemirror/search';
import { COMMAND_HOST, SEARCH_PANEL } from './search-panel-ref';

/** A button in an `<ngx-code-mirror-search-panel>`. Replaces the selected match, or else selects the next one. Nothing when the editor is read-only. */
@Directive({ selector: 'button[ngxCodeMirrorReplaceNext]', host: COMMAND_HOST })
export class NgxCodeMirrorReplaceNextDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected run(): void {
    this.panel.run(replaceNext);
  }
}
