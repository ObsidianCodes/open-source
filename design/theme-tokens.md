# Theme tokens: full list (SUPERSEDED)

> Superseded: the token system was dropped (option A, see `design/pending-analysis.md`). The theme lib now takes plain CodeMirror `Extension`s. Kept as a reference of CodeMirror's built-in selectors and colours, useful when writing a theme.

Source: the built-in styles of the installed CodeMirror packages:
- `@codemirror/view` 6.44 (base theme + tooltips)
- `@codemirror/language` 6.13 (fold + brackets + `defaultHighlightStyle`)
- `@codemirror/search` 6.7
- `@codemirror/lint` 6.9
- `@codemirror/autocomplete` 6.20
- `@codemirror/merge` 6.13

## Naming rule

Token = CodeMirror class name + property, in camelCase. Variable = `--ngx-cm-` + kebab-case of the token.
- `.cm-activeLineGutter` background → `activeLineGutterBackground` → `--ngx-cm-active-line-gutter-background`.
- CodeMirror's `.cm-*` class names are its documented styling contract, so each token maps to one known selector, and someone who knows CodeMirror can guess the token.
- Light/dark defaults below are CodeMirror's own built-in values; ours start identical.
- `—` means CodeMirror sets nothing for that mode. We pick a value; TBD.

## Editor (`@codemirror/view`)

| Token | CodeMirror selector · property | Light | Dark |
|---|---|---|---|
| `background` | `&` · background | — (transparent) | — |
| `foreground` | `&` · color | — (inherit) | — |
| `fontFamily` | `.cm-scroller` · font-family | `monospace` | `monospace` |
| `fontSize` | `&` · font-size | — (inherit) | — |
| `lineHeight` | `.cm-scroller` · line-height | `1.4` | `1.4` |
| `focusedOutline` | `&.cm-focused` · outline | `1px dotted #212121` | same |
| `caretColor` | `.cm-content` · caret-color / `.cm-cursor` · border-left-color | `black` | `white` / `#ddd` |
| `selectionBackground` | `.cm-selectionBackground` | `#d9d9d9` | `#222` |
| `focusedSelectionBackground` | `&.cm-focused … .cm-selectionBackground` | `#d7d4f0` | `#233` |
| `activeLineBackground` | `.cm-activeLine` | `#cceeff44` | `#99eeff33` |
| `specialCharColor` | `.cm-specialChar` | `red` | `#f78` |
| `placeholderColor` | `.cm-placeholder` | `#888` | `#888` |
| `trailingSpaceBackground` | `.cm-trailingSpace` | `#ff332255` | same |
| `highlightSpaceColor` | `.cm-highlightSpace` dot | `#aaa` | same |

## Gutters (`@codemirror/view`)

| Token | CodeMirror selector · property | Light | Dark |
|---|---|---|---|
| `guttersBackground` | `.cm-gutters` · background | `#f5f5f5` | `#333338` |
| `guttersColor` | `.cm-gutters` · color | `#6c6c6c` | `#ccc` |
| `guttersBorder` | `.cm-gutters` · border-color | `#ddd` | — (0 width) |
| `activeLineGutterBackground` | `.cm-activeLineGutter` | `#e2f2ff` | `#222227` |
| `activeLineGutterColor` | `.cm-activeLineGutter` · color | — | — |

## Panels, tooltips, controls (`@codemirror/view`)

| Token | CodeMirror selector · property | Light | Dark |
|---|---|---|---|
| `panelsBackground` | `.cm-panels` | `#f5f5f5` | `#333338` |
| `panelsColor` | `.cm-panels` · color | `black` | `white` |
| `panelsBorder` | `.cm-panels-top/bottom` · border | `#ddd` | — |
| `tooltipBackground` | `.cm-tooltip` (+ arrow) | `#f5f5f5` | `#333338` |
| `tooltipColor` | `.cm-tooltip` · color | — | `white` |
| `tooltipBorder` | `.cm-tooltip`, section border, arrow | `#bbb` | — |
| `buttonBackground` | `.cm-button` · gradient | `#eff1f5 → #d9d9df` | `#393939 → #111` |
| `buttonActiveBackground` | `.cm-button:active` · gradient | `#b4b4b4 → #d0d3d6` | `#111 → #333` |
| `buttonBorder` | `.cm-button` · border | `#888` | `#888` |
| `textfieldBackground` | `.cm-textfield` | `white` | inherit |
| `textfieldBorder` | `.cm-textfield` · border | `silver` | `#555` |

## Language: folding, brackets (`@codemirror/language`)

| Token | CodeMirror selector · property | Light | Dark |
|---|---|---|---|
| `foldPlaceholderBackground` | `.cm-foldPlaceholder` | `#eee` | — |
| `foldPlaceholderColor` | `.cm-foldPlaceholder` · color | `#888` | — |
| `foldPlaceholderBorder` | `.cm-foldPlaceholder` · border | `#ddd` | — |
| `matchingBracketBackground` | `&.cm-focused .cm-matchingBracket` | `#328c8252` | same |
| `nonmatchingBracketBackground` | `&.cm-focused .cm-nonmatchingBracket` | `#bb555544` | same |

## Syntax (`@codemirror/language` `defaultHighlightStyle`)

CodeMirror's default highlight style has **no dark variant**. Dark defaults: proposed from the one-dark palette (`@codemirror/theme-one-dark`, MIT). Defaults only: every token stays overridable. Groups follow its tag groups exactly.

| Token | Highlighting tags | Light |
|---|---|---|
| `syntaxMeta` | meta | `#404740` |
| `syntaxKeyword` | keyword | `#708` |
| `syntaxAtom` | atom, bool, url, contentSeparator, labelName | `#219` |
| `syntaxLiteral` | literal (numbers), inserted | `#164` |
| `syntaxString` | string, deleted | `#a11` |
| `syntaxStringSpecial` | regexp, escape, special(string) | `#e40` |
| `syntaxVariableDefinition` | definition(variableName) | `#00f` |
| `syntaxVariableLocal` | local(variableName) | `#30a` |
| `syntaxType` | typeName, namespace | `#085` |
| `syntaxClass` | className | `#167` |
| `syntaxVariableSpecial` | special(variableName), macroName | `#256` |
| `syntaxPropertyDefinition` | definition(propertyName) | `#00c` |
| `syntaxComment` | comment | `#940` |
| `syntaxInvalid` | invalid | `#f00` |

Not colours, so not tokens: link and heading (underline), emphasis (italic), strong (bold), strikethrough. They stay fixed.

Uncoloured in CodeMirror's default; extra tokens included (decided, our addition): `syntaxFunction` (function(variableName)), `syntaxProperty` (propertyName), `syntaxOperator`, `syntaxPunctuation`, `syntaxTag` (tagName), `syntaxAttribute` (attributeName). Default value: inherit, so CodeMirror-like output by default.

## Search (`@codemirror/search`)

| Token | CodeMirror selector | Light | Dark |
|---|---|---|---|
| `searchMatchBackground` | `.cm-searchMatch` | `#ffff0054` | `#00ffff8a` |
| `searchMatchSelectedBackground` | `.cm-searchMatch-selected` | `#ff6a0054` | `#ff00ff8a` |
| `selectionMatchBackground` | `.cm-selectionMatch` | `#99ff7780` | same |

## Lint (`@codemirror/lint`)

Severity colours are **not themeable** (decided). The squiggles, gutter markers, lint points and diagnostic borders keep CodeMirror's stock colours in every theme (error red, warning orange/yellow, info grey, hint blue), so their meaning stays the same everywhere. Squiggles and markers are SVG data URLs anyway, which `var()` can't reach.

| Token | CodeMirror selector | Light | Dark |
|---|---|---|---|
| `lintRangeActiveBackground` | `.cm-lintRange-active` | `#ffdd9980` | `#86714a80` |
| `diagnosticActionBackground` | `.cm-diagnosticAction` | `#444` | same |
| `diagnosticActionColor` | `.cm-diagnosticAction` · color | `white` | same |
| `lintPanelSelectedBackground` | `.cm-panel-lint [aria-selected]` | `#ddd` (focused: `Highlight`) | `#2e343e` |

## Autocomplete (`@codemirror/autocomplete`)

| Token | CodeMirror selector | Light | Dark |
|---|---|---|---|
| `completionSelectedBackground` | `.cm-tooltip-autocomplete li[aria-selected]` | `#17c` | `#347` |
| `completionSelectedColor` | same · color | `white` | `white` |
| `completionDisabledSelectedBackground` | `-disabled … [aria-selected]` | `#777` | `#444` |
| `completionInfoBorder` | section separator | `silver` | same |
| `snippetFieldBackground` | `.cm-snippetField` | `#00000022` | `#ffffff22` |
| `snippetFieldPositionBorder` | `.cm-snippetFieldPosition` | `#888` | same |

Completion icons are text glyphs and inherit the colour. No tokens.

## Diff (`@codemirror/merge`)

| Token | CodeMirror selector | Light | Dark |
|---|---|---|---|
| `changedLineBackgroundA` | `.cm-merge-a .cm-changedLine`, `.cm-deletedChunk` | `rgba(160,128,100,.08)` | same |
| `changedLineBackgroundB` | `.cm-merge-b .cm-changedLine`, `.cm-inlineChangedLine` | `rgba(100,160,128,.08)` | same |
| `changedTextA` | `.cm-merge-a .cm-changedText`, `.cm-deletedText` underline | `#ee443366` | `#ffaa9966` |
| `changedTextB` | `.cm-merge-b .cm-changedText` underline | `#22bb22aa` | `#88ff88aa` |
| `deletedTextBackgroundB` | `.cm-merge-b .cm-deletedText` | `#ff000033` | same |
| `changedLineGutterA` | `.cm-merge-a .cm-changedLineGutter`, `.cm-deletedLineGutter` | `#e43` | `#fa9` |
| `changedLineGutterB` | `.cm-merge-b .cm-changedLineGutter` | `#2b2` | `#8f8` |
| `inlineChangedLineGutter` | `.cm-inlineChangedLineGutter` | `#75d` | same |
| `collapsedLinesBackground` | `.cm-collapsedLines` gradient | `#f3f3f3` | `#222` |
| `collapsedLinesColor` | `.cm-collapsedLines` · color | `#444` | `#ddd` |
| `chunkAcceptBackground` | `.cm-chunkButtons [name=accept]` | `#2a2` | same |
| `chunkRejectBackground` | `.cm-chunkButtons [name=reject]` | `#d43` | same |

## Totals

| Group | Tokens |
|---|---|
| Editor | 14 |
| Gutters | 5 |
| Panels / tooltips / controls | 11 |
| Language | 5 |
| Syntax | 20 |
| Search | 3 |
| Lint | 4 |
| Autocomplete | 6 |
| Diff | 12 |
| **Total** | **80** |
