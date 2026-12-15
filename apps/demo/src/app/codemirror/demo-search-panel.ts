import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  NgxCodeMirrorReplaceAllDirective,
  NgxCodeMirrorReplaceInputDirective,
  NgxCodeMirrorReplaceNextDirective,
  NgxCodeMirrorSearchCaseSensitiveDirective,
  NgxCodeMirrorSearchCloseDirective,
  NgxCodeMirrorSearchInputDirective,
  NgxCodeMirrorSearchNextDirective,
  NgxCodeMirrorSearchPanel,
  NgxCodeMirrorSearchPreviousDirective,
  NgxCodeMirrorSearchRegexpDirective,
  NgxCodeMirrorSearchWholeWordDirective,
  NgxCodeMirrorSelectAllMatchesDirective,
} from '@obsidiancodes/ngx-codemirror/search';

/**
 * The demo's search panel, the same in every editor: put it inside one. Its panel finds the editor
 * through DI, as if it were written there.
 */
@Component({
  selector: 'app-demo-search-panel',
  imports: [
    NgxCodeMirrorReplaceAllDirective,
    NgxCodeMirrorReplaceInputDirective,
    NgxCodeMirrorReplaceNextDirective,
    NgxCodeMirrorSearchCaseSensitiveDirective,
    NgxCodeMirrorSearchCloseDirective,
    NgxCodeMirrorSearchInputDirective,
    NgxCodeMirrorSearchNextDirective,
    NgxCodeMirrorSearchPanel,
    NgxCodeMirrorSearchPreviousDirective,
    NgxCodeMirrorSearchRegexpDirective,
    NgxCodeMirrorSearchWholeWordDirective,
    NgxCodeMirrorSelectAllMatchesDirective,
  ],
  template: `
    <ngx-code-mirror-search-panel class="search" top>
      <input ngxCodeMirrorSearchInput placeholder="Find" aria-label="Find" />
      <button ngxCodeMirrorSearchPrevious aria-label="Previous match">↑</button>
      <button ngxCodeMirrorSearchNext aria-label="Next match">↓</button>
      <button ngxCodeMirrorSelectAllMatches>All</button>
      <label><input ngxCodeMirrorSearchCaseSensitive /> Aa</label>
      <label><input ngxCodeMirrorSearchWholeWord /> Word</label>
      <label><input ngxCodeMirrorSearchRegexp /> .*</label>
      <input ngxCodeMirrorReplaceInput placeholder="Replace" aria-label="Replace" />
      <button ngxCodeMirrorReplaceNext>Replace</button>
      <button ngxCodeMirrorReplaceAll>All</button>
      <button ngxCodeMirrorSearchClose class="close" aria-label="Close">×</button>
    </ngx-code-mirror-search-panel>
  `,
  styles: `
    .search {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      padding: 6px 8px;
      font:
        13px system-ui,
        sans-serif;
    }
    .close {
      margin-left: auto;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSearchPanel {}
