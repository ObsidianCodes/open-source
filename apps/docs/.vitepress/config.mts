import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'ngx-codemirror',
  description: 'CodeMirror 6 for Angular: signals, DI config, templates in CodeMirror sockets.',
  cleanUrls: true,
  sitemap: { hostname: 'https://ngx-codemirror.obsidiancodes.com' },
  lastUpdated: false,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]],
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
