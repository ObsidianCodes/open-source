import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { oneDark } from '@codemirror/theme-one-dark';
import { keymap, lineNumbers } from '@codemirror/view';
import {
  CODE_MIRROR_THEME_MODE,
  provideCodeMirror,
  withExtensions,
  withTheme,
} from '@obsidiancodes/ngx-codemirror';
import { appRoutes } from './app.routes';
import { demoLayout, demoLight } from './codemirror/demo-codemirror';
import { AppTheme } from './theme';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    // Every editor of the app.
    provideCodeMirror(
      { tabSize: 2 },
      withExtensions([
        demoLayout,
        lineNumbers(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
      ]),
      // Any CodeMirror theme per mode: our own (CSS variables) for light, a third-party one for dark.
      withTheme({ light: demoLight, dark: oneDark }),
    ),
    { provide: CODE_MIRROR_THEME_MODE, useFactory: () => inject(AppTheme).mode },
  ],
};
