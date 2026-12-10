import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorLintConfig } from '@obsidiancodes/ngx-codemirror-lint';
import { provideCodeMirrorTheme, withThemeTokens } from '@obsidiancodes/ngx-codemirror-theme';
import { appRoutes } from './app.routes';
import { demoLayout, demoLintSource } from './codemirror/demo-codemirror';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    // App-level CodeMirror config: every <ngx-codemirror> below inherits it.
    provideCodeMirrorConfig({ extensions: [demoLayout] }),
    provideCodeMirrorTheme(
      { initial: 'light' },
      // Token values are names of CSS variables (see styles.css), never raw values.
      withThemeTokens({
        default: { fontFamily: '--demo-mono' },
        light: {
          background: '--demo-surface',
          guttersBackground: '--demo-gutter',
          syntaxComment: '--demo-comment',
        },
        dark: {
          background: '--demo-surface-dark',
          foreground: '--demo-text-dark',
          guttersBackground: '--demo-gutter-dark',
          guttersColor: '--demo-gutter-text-dark',
          syntaxComment: '--demo-comment-dark',
        },
      }),
    ),
    provideCodeMirrorLintConfig({ source: demoLintSource, options: { delay: 300 } }),
  ],
};
