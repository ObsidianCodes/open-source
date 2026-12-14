import {
  EnvironmentInjector,
  InjectionToken,
  createEnvironmentInjector,
  runInInjectionContext,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EditorState, Facet, type Extension } from '@codemirror/state';
import { provideCodeMirror, withExtensions } from './provide';
import { injectConfiguredExtensions } from './resolve';

describe('provideCodeMirror', () => {
  const label = Facet.define<string>();

  function labels(injector: EnvironmentInjector) {
    const extensions = runInInjectionContext(injector, () =>
      injectConfiguredExtensions().map((signal) => signal()),
    );
    return EditorState.create({ extensions }).facet(label);
  }

  it('defaults to no extensions', () => {
    expect(labels(TestBed.inject(EnvironmentInjector))).toEqual([]);
  });

  it('keeps siblings at one level and inherits from parents', () => {
    TestBed.configureTestingModule({
      providers: [
        provideCodeMirror({}, withExtensions([label.of('commands'), label.of('search')])),
      ],
    });
    const root = TestBed.inject(EnvironmentInjector);
    const child = createEnvironmentInjector(
      [provideCodeMirror({}, withExtensions([label.of('lint')]))],
      root,
    );

    expect(labels(root)).toEqual(['commands', 'search']);
    expect(labels(child)).toEqual(['lint', 'commands', 'search']);
  });

  it('lets a child level replace a parent extension listed as a token', () => {
    const LINT = new InjectionToken<Extension>('LINT', { factory: () => label.of('lint') });
    TestBed.configureTestingModule({ providers: [provideCodeMirror({}, withExtensions([LINT]))] });
    const root = TestBed.inject(EnvironmentInjector);
    const child = createEnvironmentInjector(
      [{ provide: LINT, useValue: label.of('strict') }],
      root,
    );

    expect(labels(root)).toEqual(['lint']);
    expect(labels(child)).toEqual(['strict']);
  });
});
