import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorLintConfig } from '@obsidiancodes/ngx-codemirror-lint';
import { appRoutes } from './app.routes';
import { demoLintSource, demoTheme } from './codemirror/demo-codemirror';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    // App-level CodeMirror config: every <ngx-codemirror> below inherits it.
    provideCodeMirrorConfig({ theme: demoTheme }),
    provideCodeMirrorLintConfig({ source: demoLintSource, options: { delay: 300 } }),
  ],
};
