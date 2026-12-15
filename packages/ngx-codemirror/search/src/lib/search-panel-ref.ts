import { InjectionToken, type Signal } from '@angular/core';
import type { SearchQuery } from '@codemirror/search';
import type { Command } from '@codemirror/view';

/** What a search query is made of: `SearchQuery`'s constructor argument. */
export type SearchQuerySpec = ConstructorParameters<typeof SearchQuery>[0];

/** A search panel, as its parts see it. Provided by `<ngx-code-mirror-search-panel>`. */
export interface SearchPanelRef {
  /** The editor's query. `undefined` before the editor renders. */
  readonly query: Signal<SearchQuery | undefined>;
  /** Sets the editor's query: these fields changed, the others kept. */
  setQuery(patch: Partial<SearchQuerySpec>): void;
  /** Runs a search command on the editor. */
  run(command: Command): boolean;
  /** Runs the `search-panel` scope key bindings (Escape, Mod-g...), as CodeMirror's panel. Whether one handled it. */
  handleKey(event: KeyboardEvent): boolean;
}

export const SEARCH_PANEL = new InjectionToken<SearchPanelRef>('CODE_MIRROR_SEARCH_PANEL');

/** On a button of the panel: what it runs. */
export const COMMAND_HOST = { type: 'button', '(click)': 'run()' };
