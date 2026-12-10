import {
  Injectable,
  Injector,
  effect,
  inject,
  signal,
  type EffectRef,
  type Signal,
} from '@angular/core';
import type { CodeMirrorTheme } from '@obsidiancodes/ngx-codemirror';
import { CODEMIRROR_THEME_CONFIG } from './theme-config';

/**
 * Active theme for the editors at its level. Provided by `provideCodeMirrorTheme()`:
 * usually once at app level; provide it again at a lower level for a separate theme there.
 *
 * Thin on purpose: a signal plus setters. Editors follow it by themselves
 * (core's `CODEMIRROR_ACTIVE_THEME`), so it keeps no list of editors.
 */
@Injectable()
export class CodeMirrorThemeService {
  private readonly injector = inject(Injector);
  private readonly state = signal<CodeMirrorTheme>(
    inject(CODEMIRROR_THEME_CONFIG).initial ?? 'light',
  );

  /** Active theme. Read-only: change it through the methods below. */
  readonly theme: Signal<CodeMirrorTheme> = this.state.asReadonly();

  /** Switches to the light theme. */
  setLight(): void {
    this.state.set('light');
  }

  /** Switches to the dark theme. */
  setDark(): void {
    this.state.set('dark');
  }

  /**
   * Switches to `theme`.
   * While a source is bound (see {@link bind}), its next change overrides this.
   */
  set(theme: CodeMirrorTheme): void {
    this.state.set(theme);
  }

  /** Light ↔ dark. */
  toggle(): void {
    this.state.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }

  /**
   * Follows `source`: every change of it becomes the active theme.
   * Use it when the app already tracks light/dark (OS preference, user setting).
   * The service keeps no reference to the binding: each call creates an independent one.
   * Managing it (and not binding twice) is the caller's job.
   *
   * @returns The binding's `EffectRef`. The caller owns it: destroy it to stop following.
   */
  bind(source: Signal<CodeMirrorTheme>): EffectRef;
  /**
   * Same, but tied to `injector`: the binding stops when that injector is destroyed.
   * Pass the caller's injector to scope the binding to the caller's lifetime.
   */
  bind(source: Signal<CodeMirrorTheme>, injector: Injector): void;
  bind(source: Signal<CodeMirrorTheme>, injector?: Injector): EffectRef | void {
    const ref = effect(() => this.state.set(source()), { injector: injector ?? this.injector });
    if (!injector) return ref;
  }
}
