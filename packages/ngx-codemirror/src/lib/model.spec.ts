import { EnvironmentInjector, InjectionToken, Injector, createEnvironmentInjector } from '@angular/core';
import type { Extension } from '@codemirror/state';
import { TestBed } from '@angular/core/testing';
import { createCodeMirrorFeature } from './feature/factory';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from './provider';

describe('CodeMirror features', () => {
  function kinds(injector: Injector) {
    return injector.get(CODEMIRROR_CONFIG).features.map((f) => f.kind);
  }

  it('defaults to no features', () => {
    expect(kinds(TestBed.inject(Injector))).toEqual([]);
  });

  it('keeps siblings at one level and inherits from parents', () => {
    TestBed.configureTestingModule({
      providers: [
        provideCodeMirrorConfig({}, createCodeMirrorFeature('commands'), createCodeMirrorFeature('search')),
      ],
    });
    const root = TestBed.inject(EnvironmentInjector);
    const child = createEnvironmentInjector(
      [provideCodeMirrorConfig({}, createCodeMirrorFeature('lint'))],
      root,
    );

    expect(kinds(root)).toEqual(['core', 'commands', 'search']);
    expect(kinds(child)).toEqual(['commands', 'search', 'core', 'lint']);
  });

  it('lets a child level replace a parent feature of the same kind', () => {
    const marker = { replaced: true };
    const MARKER = new InjectionToken<Extension>('MARKER');
    TestBed.configureTestingModule({
      providers: [provideCodeMirrorConfig({}, createCodeMirrorFeature('lint'))],
    });
    const child = createEnvironmentInjector(
      [
        provideCodeMirrorConfig(
          {},
          createCodeMirrorFeature('lint', {
            providers: [{ provide: MARKER, useValue: marker as never }],
            extensions: MARKER,
          }),
        ),
      ],
      TestBed.inject(EnvironmentInjector),
    );

    const lint = child.get(CODEMIRROR_CONFIG).features.filter((f) => f.kind === 'lint');
    expect(lint).toHaveLength(1);
    expect(lint[0].extensions).toBe(marker);
  });
});
