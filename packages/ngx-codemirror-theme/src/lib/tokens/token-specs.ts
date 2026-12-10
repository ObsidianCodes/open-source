/*
 * Theme token catalogue. Pure data, no imports: `scripts/generate-preset.ts` reads it with plain Node.
 *
 * Every token maps to CodeMirror's own `.cm-*` selectors (naming rule: class + property, camelCase).
 * `light` / `dark` are CodeMirror's built-in values, so with no tokens set the editor looks stock.
 * Full table and sources: design/theme-tokens.md.
 */

/** `[selector, cssProperty, template?]`. Selectors start with `&` (the editor root), like `EditorView.theme`. */
export type CodeMirrorTokenRule = readonly [
  selector: string,
  property: string,
  template?: (value: string) => string,
];

export interface CodeMirrorTokenSpec {
  readonly rules: readonly CodeMirrorTokenRule[];
  /** Built-in value in light mode (and dark mode when `dark` is absent). */
  readonly light: string;
  /** Built-in value in dark mode, when CodeMirror uses a different one. */
  readonly dark?: string;
}

const underline = (v: string) => `linear-gradient(${v}, ${v}) bottom/100% 2px no-repeat`;
const collapsed = (v: string) =>
  `linear-gradient(to bottom, transparent 0, ${v} 30%, ${v} 70%, transparent 100%)`;
const spaceDot = (v: string) => `radial-gradient(circle at 50% 55%, ${v} 20%, transparent 0)`;

/** Tokens styled by the theme lib itself (everything except syntax colours). */
export const CODEMIRROR_THEME_TOKENS = {
  // Editor (@codemirror/view)
  background: { rules: [['&', 'backgroundColor']], light: 'transparent' },
  foreground: { rules: [['&', 'color']], light: 'inherit' },
  fontFamily: { rules: [['& .cm-scroller', 'fontFamily']], light: 'monospace' },
  fontSize: { rules: [['&', 'fontSize']], light: 'inherit' },
  lineHeight: { rules: [['& .cm-scroller', 'lineHeight']], light: '1.4' },
  focusedOutline: { rules: [['&.cm-focused', 'outline']], light: '1px dotted #212121' },
  caretColor: {
    rules: [
      ['& .cm-content', 'caretColor'],
      ['& .cm-cursor', 'borderLeftColor'],
      ['& .cm-dropCursor', 'borderLeftColor'],
    ],
    light: 'black',
    dark: '#ddd',
  },
  selectionBackground: {
    rules: [['& .cm-selectionBackground', 'background']],
    light: '#d9d9d9',
    dark: '#222',
  },
  focusedSelectionBackground: {
    rules: [
      ['&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground', 'background'],
    ],
    light: '#d7d4f0',
    dark: '#233',
  },
  activeLineBackground: {
    rules: [['& .cm-activeLine', 'backgroundColor']],
    light: '#cceeff44',
    dark: '#99eeff33',
  },
  specialCharColor: { rules: [['& .cm-specialChar', 'color']], light: 'red', dark: '#f78' },
  placeholderColor: { rules: [['& .cm-placeholder', 'color']], light: '#888' },
  trailingSpaceBackground: {
    rules: [['& .cm-trailingSpace', 'backgroundColor']],
    light: '#ff332255',
  },
  highlightSpaceColor: {
    rules: [['& .cm-highlightSpace', 'backgroundImage', spaceDot]],
    light: '#aaa',
  },

  // Gutters (@codemirror/view)
  guttersBackground: {
    rules: [['& .cm-gutters', 'backgroundColor']],
    light: '#f5f5f5',
    dark: '#333338',
  },
  guttersColor: { rules: [['& .cm-gutters', 'color']], light: '#6c6c6c', dark: '#ccc' },
  guttersBorder: { rules: [['& .cm-gutters', 'borderColor']], light: '#ddd' },
  activeLineGutterBackground: {
    rules: [['& .cm-activeLineGutter', 'backgroundColor']],
    light: '#e2f2ff',
    dark: '#222227',
  },
  activeLineGutterColor: { rules: [['& .cm-activeLineGutter', 'color']], light: 'inherit' },

  // Panels, tooltips, controls (@codemirror/view)
  panelsBackground: {
    rules: [['& .cm-panels', 'backgroundColor']],
    light: '#f5f5f5',
    dark: '#333338',
  },
  panelsColor: { rules: [['& .cm-panels', 'color']], light: 'black', dark: 'white' },
  panelsBorder: {
    rules: [
      ['& .cm-panels-top', 'borderBottomColor'],
      ['& .cm-panels-bottom', 'borderTopColor'],
    ],
    light: '#ddd',
  },
  tooltipBackground: {
    rules: [
      ['& .cm-tooltip', 'backgroundColor'],
      ['& .cm-tooltip-above .cm-tooltip-arrow:after', 'borderTopColor'],
      ['& .cm-tooltip-below .cm-tooltip-arrow:after', 'borderBottomColor'],
    ],
    light: '#f5f5f5',
    dark: '#333338',
  },
  tooltipColor: { rules: [['& .cm-tooltip', 'color']], light: 'inherit', dark: 'white' },
  tooltipBorder: {
    rules: [
      ['& .cm-tooltip', 'borderColor'],
      ['& .cm-tooltip-section:not(:first-child)', 'borderTopColor'],
      ['& .cm-tooltip-above .cm-tooltip-arrow:before', 'borderTopColor'],
      ['& .cm-tooltip-below .cm-tooltip-arrow:before', 'borderBottomColor'],
    ],
    light: '#bbb',
    // CodeMirror draws no tooltip border in dark mode; its arrow uses the background colour.
    dark: '#333338',
  },
  buttonBackground: {
    rules: [['& .cm-button', 'background']],
    light: 'linear-gradient(#eff1f5, #d9d9df)',
    dark: 'linear-gradient(#393939, #111)',
  },
  buttonActiveBackground: {
    rules: [['& .cm-button:active', 'background']],
    light: 'linear-gradient(#b4b4b4, #d0d3d6)',
    dark: 'linear-gradient(#111, #333)',
  },
  buttonBorder: { rules: [['& .cm-button', 'borderColor']], light: '#888' },
  textfieldBackground: {
    rules: [['& .cm-textfield', 'backgroundColor']],
    light: 'white',
    dark: 'inherit',
  },
  textfieldBorder: { rules: [['& .cm-textfield', 'borderColor']], light: 'silver', dark: '#555' },

  // Folding, brackets (@codemirror/language)
  foldPlaceholderBackground: {
    rules: [['& .cm-foldPlaceholder', 'backgroundColor']],
    light: '#eee',
  },
  foldPlaceholderColor: { rules: [['& .cm-foldPlaceholder', 'color']], light: '#888' },
  foldPlaceholderBorder: { rules: [['& .cm-foldPlaceholder', 'borderColor']], light: '#ddd' },
  matchingBracketBackground: {
    rules: [['&.cm-focused .cm-matchingBracket', 'backgroundColor']],
    light: '#328c8252',
  },
  nonmatchingBracketBackground: {
    rules: [['&.cm-focused .cm-nonmatchingBracket', 'backgroundColor']],
    light: '#bb555544',
  },

  // Search (@codemirror/search)
  searchMatchBackground: {
    rules: [['& .cm-searchMatch', 'backgroundColor']],
    light: '#ffff0054',
    dark: '#00ffff8a',
  },
  searchMatchSelectedBackground: {
    rules: [['& .cm-searchMatch-selected', 'backgroundColor']],
    light: '#ff6a0054',
    dark: '#ff00ff8a',
  },
  selectionMatchBackground: {
    rules: [['& .cm-selectionMatch', 'backgroundColor']],
    light: '#99ff7780',
  },

  // Lint (@codemirror/lint). Severity colours are deliberately NOT tokens.
  lintRangeActiveBackground: {
    rules: [['& .cm-lintRange-active', 'backgroundColor']],
    light: '#ffdd9980',
    dark: '#86714a80',
  },
  diagnosticActionBackground: {
    rules: [['& .cm-diagnosticAction', 'backgroundColor']],
    light: '#444',
  },
  diagnosticActionColor: { rules: [['& .cm-diagnosticAction', 'color']], light: 'white' },
  lintPanelSelectedBackground: {
    rules: [['& .cm-panel.cm-panel-lint ul [aria-selected]', 'backgroundColor']],
    light: '#ddd',
    dark: '#2e343e',
  },

  // Autocomplete (@codemirror/autocomplete). Keep "selected" before "disabled selected": same specificity, order decides.
  completionSelectedBackground: {
    rules: [['& .cm-tooltip-autocomplete ul li[aria-selected]', 'background']],
    light: '#17c',
    dark: '#347',
  },
  completionSelectedColor: {
    rules: [['& .cm-tooltip-autocomplete ul li[aria-selected]', 'color']],
    light: 'white',
  },
  completionDisabledSelectedBackground: {
    rules: [['& .cm-tooltip-autocomplete-disabled ul li[aria-selected]', 'background']],
    light: '#777',
    dark: '#444',
  },
  completionInfoBorder: {
    rules: [
      ['& .cm-tooltip.cm-tooltip-autocomplete > ul > completion-section', 'borderBottomColor'],
    ],
    light: 'silver',
  },
  snippetFieldBackground: {
    rules: [['& .cm-snippetField', 'backgroundColor']],
    light: '#00000022',
    dark: '#ffffff22',
  },
  snippetFieldPositionBorder: {
    rules: [['& .cm-snippetFieldPosition', 'borderLeftColor']],
    light: '#888',
  },

  // Diff (@codemirror/merge)
  changedLineBackgroundA: {
    rules: [
      ['&.cm-merge-a .cm-changedLine', 'backgroundColor'],
      ['& .cm-deletedChunk', 'backgroundColor'],
    ],
    light: 'rgba(160, 128, 100, .08)',
  },
  changedLineBackgroundB: {
    rules: [
      ['&.cm-merge-b .cm-changedLine', 'backgroundColor'],
      ['& .cm-inlineChangedLine', 'backgroundColor'],
    ],
    light: 'rgba(100, 160, 128, .08)',
  },
  changedTextA: {
    rules: [
      ['&.cm-merge-a .cm-changedText', 'background', underline],
      ['& .cm-deletedChunk .cm-deletedText', 'background', underline],
    ],
    light: '#ee443366',
    dark: '#ffaa9966',
  },
  changedTextB: {
    rules: [['&.cm-merge-b .cm-changedText', 'background', underline]],
    light: '#22bb22aa',
    dark: '#88ff88aa',
  },
  deletedTextBackgroundB: {
    rules: [['&.cm-merge-b .cm-deletedText', 'background']],
    light: '#ff000033',
  },
  changedLineGutterA: {
    rules: [
      ['&.cm-merge-a .cm-changedLineGutter', 'background'],
      ['& .cm-deletedLineGutter', 'background'],
    ],
    light: '#e43',
    dark: '#fa9',
  },
  changedLineGutterB: {
    rules: [['&.cm-merge-b .cm-changedLineGutter', 'background']],
    light: '#2b2',
    dark: '#8f8',
  },
  inlineChangedLineGutter: {
    rules: [['& .cm-inlineChangedLineGutter', 'background']],
    light: '#75d',
  },
  collapsedLinesBackground: {
    rules: [['& .cm-collapsedLines', 'background', collapsed]],
    light: '#f3f3f3',
    dark: '#222',
  },
  collapsedLinesColor: { rules: [['& .cm-collapsedLines', 'color']], light: '#444', dark: '#ddd' },
  chunkAcceptBackground: {
    rules: [['& .cm-deletedChunk button[name=accept]', 'background']],
    light: '#2a2',
  },
  chunkRejectBackground: {
    rules: [['& .cm-deletedChunk button[name=reject]', 'background']],
    light: '#d43',
  },
} as const satisfies Record<string, CodeMirrorTokenSpec>;

/**
 * Syntax colour tokens. Data only: the highlight style that reads them is not built yet
 * (open: where syntax colours live, card 4 in design/pending-analysis.md).
 * Light = CodeMirror `defaultHighlightStyle`; dark = one-dark palette (proposed defaults).
 * The 6 extras (function ... attribute) are uncoloured in CodeMirror: light = inherit.
 */
export const CODEMIRROR_SYNTAX_TOKENS = {
  syntaxMeta: { light: '#404740', dark: '#7d8799' },
  syntaxKeyword: { light: '#708', dark: '#c678dd' },
  syntaxAtom: { light: '#219', dark: '#d19a66' },
  syntaxLiteral: { light: '#164', dark: '#e5c07b' },
  syntaxString: { light: '#a11', dark: '#98c379' },
  syntaxStringSpecial: { light: '#e40', dark: '#56b6c2' },
  syntaxVariableDefinition: { light: '#00f', dark: '#abb2bf' },
  syntaxVariableLocal: { light: '#30a', dark: '#e06c75' },
  syntaxType: { light: '#085', dark: '#e5c07b' },
  syntaxClass: { light: '#167', dark: '#e5c07b' },
  syntaxVariableSpecial: { light: '#256', dark: '#d19a66' },
  syntaxPropertyDefinition: { light: '#00c', dark: '#abb2bf' },
  syntaxComment: { light: '#940', dark: '#7d8799' },
  syntaxInvalid: { light: '#f00', dark: '#ffffff' },
  syntaxFunction: { light: 'inherit', dark: '#61afef' },
  syntaxProperty: { light: 'inherit', dark: '#e06c75' },
  syntaxOperator: { light: 'inherit', dark: '#56b6c2' },
  syntaxPunctuation: { light: 'inherit', dark: '#abb2bf' },
  syntaxTag: { light: 'inherit', dark: '#e06c75' },
  syntaxAttribute: { light: 'inherit', dark: '#d19a66' },
} as const satisfies Record<string, { light: string; dark: string }>;

/** `gutterBackground` → `--ngx-cm-gutter-background`. */
export function codeMirrorTokenVariable(token: string): `--ngx-cm-${string}` {
  return `--ngx-cm-${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}
