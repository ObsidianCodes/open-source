import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { oneDark } from '@codemirror/theme-one-dark';
import { provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorLintConfig } from '@obsidiancodes/ngx-codemirror-lint';
import { provideCodeMirrorTheme, withThemes } from '@obsidiancodes/ngx-codemirror-theme';
import { appRoutes } from './app.routes';
import { demoLayout, demoLight, demoLintSource } from './codemirror/demo-codemirror';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    // App-level CodeMirror config: every <ngx-codemirror> below inherits it.
    provideCodeMirrorConfig({ extensions: [demoLayout] }),
    // Any CodeMirror theme per mode: our own (CSS variables) for light, a third-party one for dark.
    provideCodeMirrorTheme({ initial: 'light' }, withThemes({ light: demoLight, dark: oneDark })),
    provideCodeMirrorLintConfig({ source: demoLintSource, options: { delay: 300 } }),
  ],
};
