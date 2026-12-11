import { ApplicationConfig, provideBrowserGlobalErrorListeners } from "@angular/core";
import { provideRouter } from "@angular/router";
import { oneDark } from "@codemirror/theme-one-dark";
import { provideCodeMirrorConfig, withExtensions } from "@obsidiancodes/ngx-codemirror";
import { withThemeExtension } from "@obsidiancodes/ngx-codemirror-theme";
import { appRoutes } from "./app.routes";
import { demoLayout, demoLight } from "./codemirror/demo-codemirror";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    // App-level CodeMirror config: every <ngx-codemirror-editor> below inherits it.
    provideCodeMirrorConfig(
      {},
      withExtensions([demoLayout]),
      // Any CodeMirror theme per mode: our own (CSS variables) for light, a third-party one for dark.
      withThemeExtension({ initial: "light", light: demoLight, dark: oneDark }),
    ),
  ],
};
