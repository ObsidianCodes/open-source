import { createMarkdownRenderer, defineLoader } from 'vitepress';

// Hero card on the landing page. Rendered at build time with VitePress's own
// markdown renderer, so it gets the same Shiki theme and code-group tabs as the docs.
const source = `
::: code-group

\`\`\`ts [app.config.ts]
// configure every editor once, through DI
export const appConfig: ApplicationConfig = {
  providers: [
    provideCodeMirror(
      { tabSize: 2 },
      withExtensions([lineNumbers(), javascript()]),
      withTheme({ dark: oneDark }),
    ),
  ],
};
\`\`\`

\`\`\`html [editor.html]
<!-- Angular templates for CodeMirror's UI -->
<ngx-code-mirror-editor [doc]="source()">
  <ngx-code-mirror-panel top>
    <app-undo-button />
  </ngx-code-mirror-panel>

  <ng-template ngxCodeMirrorHoverTooltip let-word>
    <strong>{{ word.text }}</strong>
  </ng-template>
</ngx-code-mirror-editor>
\`\`\`

\`\`\`ts [undo-button.ts]
// editor state, read as a signal
export class UndoButton {
  readonly editor = inject(CODE_MIRROR_EDITOR);
  readonly canUndo = this.editor.select(
    (state) => undoDepth(state) > 0,
  );
  readonly undo = undo;
}
\`\`\`

:::
`;

export interface HeroCode {
  html: string;
}

declare const data: HeroCode;
export { data };

export default defineLoader({
  async load(): Promise<HeroCode> {
    const md = await createMarkdownRenderer(process.cwd());
    return { html: md.render(source) };
  },
});
