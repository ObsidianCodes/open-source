import { defineConfig } from 'vitepress';
import llmstxt from 'vitepress-plugin-llms';

const DOMAIN = 'https://ngx-codemirror.obsidiancodes.com';

// Intro of /llms.txt, the index AI agents read first.
const llmsDescription =
  'Angular adapter for CodeMirror 6. Configure editors through dependency injection, read editor state as signals, and use Angular templates for specific parts of the editor UI: panels, tooltips, lint messages, completion info, fold placeholders, search panel and diff controls.';

const llmsDetails = `One npm package, \`@obsidiancodes/ngx-codemirror\`, with a root entry and secondary entry points: \`/forms\`, \`/diff/unified\`, \`/diff/split\`, \`/search\`, \`/lint\`, \`/autocomplete\`, \`/language\`, \`/i18n\`. Requires Angular 22.2 or newer.

Mental model: CodeMirror's own extensions go into \`provideCodeMirror({}, withExtensions([...]))\` at any injector level. \`<ngx-code-mirror-editor>\` renders the editor. The library's components and \`ng-template\` directives go inside that element, and each one fills a specific part of CodeMirror's UI.

Constraints:
- It is an adapter, not an abstraction layer. Extensions, commands and types come from the \`@codemirror/*\` packages, unchanged.
- \`[doc]\` is one-way: typing never writes back. Read the text with \`getText()\` on demand, or use \`<ngx-code-mirror-field>\` from \`/forms\` for a value that stays in sync.
- Templates go in those places only. Your own Angular content can't be placed in the text itself (no inline widgets or custom gutter markers).
- Signal forms only. There is no \`ControlValueAccessor\`, so \`formControl\` and \`ngModel\` don't work.
- \`provideCodeMirror()\` is the only provider function. Everything else is a \`with*()\` feature passed to it.
- Before 1.0, so the API can change between versions.

Runnable source for every example in these docs: https://github.com/ObsidianCodes/ngx-codemirror-examples

Agent skill with ngx-codemirror patterns for coding agents: \`npx skills add obsidiancodes/skills --skill ngx-codemirror\`.`;

export default defineConfig({
  title: 'ngx-codemirror',
  description: 'CodeMirror 6 for Angular: signals, DI config, templates for panels, tooltips and diff controls.',
  cleanUrls: true,
  sitemap: { hostname: DOMAIN },
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' }],
  ],
  vite: {
    plugins: [
      // Writes /llms.txt, /llms-full.txt and a .md file next to every page.
      llmstxt({
        domain: DOMAIN,
        customTemplateVariables: { description: llmsDescription, details: llmsDetails },
      }),
    ],
  },
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'API', link: '/api/core' },
      { text: 'Roadmap', link: '/guide/roadmap' },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Introduction', link: '/guide/introduction' },
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Configuration', link: '/guide/configuration' },
          { text: 'Editor & handle', link: '/guide/editor' },
          { text: 'Panels & placeholder', link: '/guide/panels' },
          { text: 'Hover tooltip', link: '/guide/hover' },
          { text: 'Scope', link: '/guide/scope' },
          { text: 'Working with AI', link: '/guide/working-with-ai' },
          { text: 'Roadmap', link: '/guide/roadmap' },
        ],
      },
      {
        text: 'Features',
        items: [
          { text: 'Forms', link: '/guide/forms' },
          { text: 'Diff', link: '/guide/diff' },
          { text: 'Search panel', link: '/guide/search' },
          { text: 'Lint messages', link: '/guide/lint' },
          { text: 'Autocomplete', link: '/guide/autocomplete' },
          { text: 'Folding', link: '/guide/folding' },
          { text: 'Localization', link: '/guide/i18n' },
        ],
      },
      {
        text: 'API Reference',
        items: [
          { text: 'Root entry', link: '/api/core' },
          { text: '/forms', link: '/api/forms' },
          { text: '/diff/unified', link: '/api/diff-unified' },
          { text: '/diff/split', link: '/api/diff-split' },
          { text: '/search', link: '/api/search' },
          { text: '/lint', link: '/api/lint' },
          { text: '/autocomplete', link: '/api/autocomplete' },
          { text: '/language', link: '/api/language' },
          { text: '/i18n', link: '/api/i18n' },
        ],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/ObsidianCodes/open-source' }],
    search: { provider: 'local' },
    outline: [2, 3],
  },
});
