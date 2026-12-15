import {
  Component,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { closeSearchPanel, openSearchPanel, searchPanelOpen } from '@codemirror/search';
import { CODE_MIRROR_EDITOR, NgxCodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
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
import { AppTheme } from '../../theme';

const SAMPLE = `// Search me: Mod-f opens the panel, Escape closes it.
const apple = 'apple';
const Apple = 'Apple';
const pineapple = apple + 'pine';
function findApple(list) {
  return list.find((item) => item === apple);
}
// apple, APPLE, apples, pineapple
`;

@Component({
  selector: 'app-search-page',
  imports: [
    NgxCodeMirrorEditor,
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
    <h2>Search</h2>
    <p>
      <code>search()</code>, <code>searchKeymap</code>: <code>route.ts</code>. Click in an editor,
      press <kbd>Mod-f</kbd>.
    </p>

    <div class="controls">
      <button type="button" (click)="theme.toggle()">Theme: {{ theme.mode() }}</button>
      <label
        ><input type="checkbox" [checked]="own()" (change)="reopening(own)" /> own panel
        (<code>&#64;if</code>: off = CodeMirror's)</label
      >
      <label
        ><input type="checkbox" [checked]="top()" (change)="reopening(top)" /> top (read when it
        opens)</label
      >
      <label
        ><input type="checkbox" [checked]="readonly()" (change)="readonly.set(!readonly())" />
        readonly</label
      >
    </div>

    <h3><code>&lt;ngx-code-mirror-search-panel&gt;</code></h3>
    <ngx-code-mirror-editor
      #editor="ngxCodeMirror"
      [doc]="sample"
      [readonly]="readonly()"
      aria-label="Searchable editor"
    >
      @if (own()) {
        <ngx-code-mirror-search-panel class="search" [top]="top()" #panel>
          <div class="row">
            <input ngxCodeMirrorSearchInput placeholder="Find" aria-label="Find" />
            <button ngxCodeMirrorSearchPrevious aria-label="Previous match">↑</button>
            <button ngxCodeMirrorSearchNext aria-label="Next match">↓</button>
            <button ngxCodeMirrorSelectAllMatches>All</button>
            <label><input ngxCodeMirrorSearchCaseSensitive /> Aa</label>
            <label><input ngxCodeMirrorSearchWholeWord /> Word</label>
            <label><input ngxCodeMirrorSearchRegexp /> .*</label>
            <button ngxCodeMirrorSearchClose class="close" aria-label="Close">×</button>
          </div>
          @if (!readonly()) {
            <div class="row">
              <input ngxCodeMirrorReplaceInput placeholder="Replace" aria-label="Replace" />
              <button ngxCodeMirrorReplaceNext>Replace</button>
              <button ngxCodeMirrorReplaceAll>Replace all</button>
            </div>
          }
          <small>query: {{ panel.query()?.search || '(empty)' }}</small>
        </ngx-code-mirror-search-panel>
      }
    </ngx-code-mirror-editor>

    <div class="controls">
      <button type="button" (click)="editor.run(open)">Open search (openSearchPanel)</button>
      <button type="button" (click)="editor.run(close)">Close (closeSearchPanel)</button>
    </div>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      align-items: center;
      margin: 12px 0;
    }
    .search {
      padding: 6px 8px;
      font:
        13px system-ui,
        sans-serif;
      font-weight: 600;
    }
    .search button {
      padding: 2px 10px;
      border: none;
      border-radius: 4px;
      background: #1565c0;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      margin-bottom: 4px;
    }
    .close {
      margin-left: auto;
    }
  `,
})
export class SearchPage {
  protected readonly theme = inject(AppTheme);
  private readonly injector = inject(Injector);
  protected readonly sample = SAMPLE;
  protected readonly own = signal(true);
  protected readonly top = signal(true);
  protected readonly readonly = signal(false);
  protected readonly open = openSearchPanel;
  protected readonly close = closeSearchPanel;

  private readonly editor = viewChild.required(CODE_MIRROR_EDITOR);

  /**
   * CodeMirror keeps an open panel as it is: which panel, and `top`, show from its next opening.
   * For the demo: flips the switch, and an open panel is closed and opened again, so it shows right away.
   */
  protected reopening(setting: WritableSignal<boolean>): void {
    const editor = this.editor();
    const view = editor.view();
    const wasOpen = !!view && searchPanelOpen(view.state);
    if (wasOpen) editor.run(closeSearchPanel);
    setting.update((value) => !value);
    // After render: the panel component is created or destroyed, or has its new `top`.
    if (wasOpen) afterNextRender(() => editor.run(openSearchPanel), { injector: this.injector });
  }
}
