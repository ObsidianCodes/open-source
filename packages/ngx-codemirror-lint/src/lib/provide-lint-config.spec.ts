import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorLintConfig } from './provide-lint-config';

describe('provideCodeMirrorLintConfig', () => {
  it("registers the 'lint' feature", () => {
    TestBed.configureTestingModule({
      providers: [provideCodeMirrorLintConfig({ source: () => [] })],
    });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['lint']);
  });
});
