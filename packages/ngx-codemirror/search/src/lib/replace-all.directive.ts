import { Directive, inject } from '@angular/core';
import { replaceAll } from '@codemirror/search';
import { COMMAND_HOST, SEARCH_PANEL } from './search-panel-ref';

/** A button in an `<ngx-code-mirror-search-panel>`. Replaces every match. Nothing when the editor is read-only. */
@Directive({ selector: 'button[ngxCodeMirrorReplaceAll]', host: COMMAND_HOST })
export class NgxCodeMirrorReplaceAllDirective {
  private readonly panel = inject(SEARCH_PANEL);

  protected run(): void {
    this.panel.run(replaceAll);
  }
}
