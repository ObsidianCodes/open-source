import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withDiffConfig } from './with-diff-config';

describe('withDiffConfig', () => {
  it("registers the 'diff' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorConfig({}, withDiffConfig())] });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'diff']);
  });
});
