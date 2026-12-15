import { Injectable, signal } from '@angular/core';
import type { CodeMirrorThemeMode } from '@obsidiancodes/ngx-codemirror';

/** The app's theme. CodeMirror only reads `mode`: see `CODE_MIRROR_THEME_MODE` in app.config.ts. */
@Injectable({ providedIn: 'root' })
export class AppTheme {
  readonly mode = signal<CodeMirrorThemeMode>('light');

  toggle(): void {
    this.mode.update((mode) => (mode === 'dark' ? 'light' : 'dark'));
  }
}
