---
description: 'The hover tooltip template, the default word source, your own hover source, the empty-box limitation and typed context.'
---

# Hover tooltip

`ngxCodeMirrorHoverTooltip` is a template that shows when the pointer rests on the text.

## Default: the word under the pointer

Without any setup, `let-x` is the hovered word, with its `text` and its `from` and `to` offsets.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorHoverTooltip let-word>
    <strong>{{ word.text }}</strong> at {{ word.from }}–{{ word.to }}
  </ng-template>
</ngx-code-mirror-editor>
```

| Input | Type | What it does |
| --- | --- | --- |
| `hoverTime` | `number` | Milliseconds before the tooltip shows. Defaults to 300. |
| `hideOnChange` | `boolean` | Hides the tooltip when the text or the selection changes. |

<Example title="Hover: word under the pointer" app="hover" example="hover-word" />

## Your own source

To show something else, such as docs or type information, add `withHoverSource()` to `provideCodeMirror()`:

```ts
provideCodeMirror(
  {},
  withHoverSource(() => {
    const docs = inject(KeywordDocs); // runs once, in an injection context
    return ({ state }, pos) => {
      const range = state.wordAt(pos);
      if (!range) return null;
      const word = state.sliceDoc(range.from, range.to);
      const doc = docs.get(word);
      return doc ? { pos: range.from, end: range.to, data: { word, doc } } : null;
    };
  }),
)
```

The inner function gets the view, the document offset under the pointer, and the side of that offset the pointer is on (`-1` before, `1` after). It can return a promise. Return `null` for no tooltip, or:

| Field | What it holds |
| --- | --- |
| `pos` | Start of the range the tooltip is about. |
| `end?` | End of that range. The tooltip stays open while the pointer is inside it. |
| `above?` | Show the tooltip above the text when there's room. |
| `data` | What your template receives as `let-x`. |

The closest source wins, so a component can override the app's.

If you already have a class with a `hoverAt(view, pos, side)` method (the `CodeMirrorHoverSource<T>` interface), provide it directly:

```ts
{ provide: CODE_MIRROR_HOVER_SOURCE, useExisting: SymbolHoverService }
```

<Example title="Hover: own source" app="hover" example="hover-own-source" />

## Limitation: the empty box

The tooltip box is created before your template runs. If you filter words in the template, every word you skip shows an empty box:

```html
<!-- ✗ empty box over every word that isn't a keyword -->
<ng-template ngxCodeMirrorHoverTooltip let-word>
  @if (keywords.has(word.text)) { {{ docs[word.text] }} }
</ng-template>
```

Filter in your own source instead, by returning `null` as in the example above.

## Typed `let-x`

`let-x` is typed as `any`, because its type can't come from DI. To type it, or to use several tooltips with a source each, write your own directive. It uses ours as a host directive, provides its own source and declares an `ngTemplateContextGuard`:

```ts
export interface SymbolInfo {
  readonly name: string;
  readonly doc: string;
}

@Injectable()
export class SymbolHover implements CodeMirrorHoverSource<SymbolInfo> {
  private readonly index = inject(SymbolIndex);

  hoverAt(view: EditorView, pos: number): CodeMirrorHover<SymbolInfo> | null {
    const symbol = this.index.find(view.state, pos);
    return symbol ? { pos: symbol.from, end: symbol.to, data: symbol } : null;
  }
}

@Directive({
  selector: 'ng-template[appSymbolHover]',
  hostDirectives: [
    { directive: NgxCodeMirrorHoverTooltipDirective, inputs: ['hoverTime', 'hideOnChange'] },
  ],
  providers: [SymbolHover, { provide: CODE_MIRROR_HOVER_SOURCE, useExisting: SymbolHover }],
})
export class SymbolHoverDirective {
  static ngTemplateContextGuard(
    _dir: SymbolHoverDirective,
    ctx: unknown,
  ): ctx is { $implicit: SymbolInfo } {
    return true;
  }
}
```

```html
<ng-template appSymbolHover let-symbol>
  <code>{{ symbol.name }}</code> {{ symbol.doc }}   <!-- symbol is typed as SymbolInfo -->
</ng-template>
```

<Example title="Hover: typed directive" app="hover" example="hover-typed-directive" />
