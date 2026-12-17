---
description: 'The hover tooltip template, the default word source, your own hover source, the empty-box limitation and typed context.'
---

# Hover tooltip

`ngxCodeMirrorHoverTooltip` is a template that appears when the pointer rests over the text.

## Default: the word under the pointer

This works without any setup. `let-x` receives the hovered word as a `CodeMirrorHoveredWord`:

| Field | What it holds |
| --- | --- |
| `text` | The word itself. |
| `from` | The offset where it starts. |
| `to` | The offset where it ends. |

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorHoverTooltip let-word>
    <strong>{{ word.text }}</strong> at {{ word.from }}–{{ word.to }}
  </ng-template>
</ngx-code-mirror-editor>
```

The tooltip stays open while the pointer is over the word.

| Input | Type | What it does |
| --- | --- | --- |
| `hoverTime` | `number` | How long to wait before showing the tooltip, in milliseconds. Defaults to 300. |
| `hideOnChange` | `boolean` | Hides the tooltip when the text or the selection changes. |

<Example title="Hover: word under the pointer" app="hover" example="hover-word" />

## Your own source

When you want to show something other than the word (symbol docs, type information, the result of a lookup), register your own source with `withHoverSource()` in `provideCodeMirror()`:

```ts
provideCodeMirror(
  {},
  withHoverSource(() => {
    const symbols = inject(SymbolIndex);           // inject() here: the factory runs once, in an injection context
    return (view, pos, side) => {
      const symbol = symbols.find(view.state, pos);
      if (!symbol) return null;                     // returning null means no tooltip
      return { pos: symbol.from, end: symbol.to, data: symbol };
    };
  }),
)
```

The factory returns a function with the signature `(view, pos, side) => CodeMirrorHover<T> | null | Promise<…>`.

- `pos` is the document offset under the pointer. `side` tells you whether the pointer is before that position (`-1`) or after it (`1`).
- The function can be async. If you need to ask a server, return a promise.

What it returns is a `CodeMirrorHover<T>`:

| Field | What it holds |
| --- | --- |
| `pos` | The start of the range the tooltip is about. |
| `end?` | The end of that range. The tooltip stays open while the pointer is anywhere inside it. |
| `above?` | Show the tooltip above the text when there's room. |
| `data` | Whatever your template should receive as `let-x`. |

If you already have a class that does this, provide the token directly:

```ts
{ provide: CODE_MIRROR_HOVER_SOURCE, useExisting: SymbolHoverService }
```

The class implements `CodeMirrorHoverSource<T>`, which has a single method, `hoverAt(view, pos, side)`.

<Example title="Hover: own source" app="hover" example="hover-own-source" />

## Where to set it up

| What you need | What to do |
| --- | --- |
| The word is enough | Just add the template. No provider needed. |
| Something else, in some editors | Call `withHoverSource()` in that component's or route's `provideCodeMirror()`. |
| Something else, across the whole app | Make the same call in `app.config.ts`. |

The closest source wins, so a component's source overrides the app's.

## Limitation: the empty box

The default source answers for **every** word, and the tooltip box is created before your template gets a chance to decide anything. So if you try to filter words inside the template, you end up with an empty box over every word you skip:

```html
<!-- ✗ shows an empty box over every word that isn't a keyword -->
<ng-template ngxCodeMirrorHoverTooltip let-word>
  @if (keywords.has(word.text)) { {{ docs[word.text] }} }
</ng-template>
```

To skip words properly, write your own source and return `null` for the ones you don't want. Then no box is created at all.

```ts
withHoverSource(() => {
  const docs = inject(KeywordDocs);
  return ({ state }, pos) => {
    const range = state.wordAt(pos);
    if (!range) return null;
    const word = state.sliceDoc(range.from, range.to);
    const doc = docs.get(word);
    return doc ? { pos: range.from, end: range.to, data: { word, doc } } : null;
  };
})
```

## Typed `let-x`

With the plain directive, `let-x` is typed as `any`, because its type can't be worked out from DI. If you want it typed, or you need several tooltips that each use a different source, write your own directive that:

- uses ours as a host directive,
- provides its own source, and
- declares an `ngTemplateContextGuard`.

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
