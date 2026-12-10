import { Injector, createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES, provideCodeMirrorFeature } from './feature';

describe('provideCodeMirrorFeature', () => {
  function kinds(injector: Injector) {
    return injector.get(CODEMIRROR_FEATURES).map((f) => f.kind);
  }

  it('defaults to no features', () => {
    expect(kinds(TestBed.inject(Injector))).toEqual([]);
  });

  it('keeps siblings at one level and inherits from parents', () => {
    TestBed.configureTestingModule({
      providers: [
        provideCodeMirrorFeature('commands', () => []),
        provideCodeMirrorFeature('search', () => []),
      ],
    });
    const root = TestBed.inject(EnvironmentInjector);
    const child = createEnvironmentInjector([provideCodeMirrorFeature('lint', () => [])], root);

    expect(kinds(root)).toEqual(['commands', 'search']);
    expect(kinds(child)).toEqual(['commands', 'search', 'lint']);
  });

  it('lets a child level replace a parent feature of the same kind', () => {
    const marker = { replaced: true };
    TestBed.configureTestingModule({ providers: [provideCodeMirrorFeature('lint', () => [])] });
    const child = createEnvironmentInjector(
      [provideCodeMirrorFeature('lint', () => marker as never)],
      TestBed.inject(EnvironmentInjector),
    );

    const features = child.get(CODEMIRROR_FEATURES);
    expect(features).toHaveLength(1);
    expect(features[0].extensions).toBe(marker);
  });
});
