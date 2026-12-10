import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorDiffConfig } from './provide-diff-config';

describe('provideCodeMirrorDiffConfig', () => {
  it("registers the 'diff' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorDiffConfig()] });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['diff']);
  });
});
