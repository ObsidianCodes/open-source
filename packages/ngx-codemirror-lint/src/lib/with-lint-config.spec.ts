import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withLintConfig } from './with-lint-config';

describe('withLintConfig', () => {
  it("registers the 'lint' feature", () => {
    TestBed.configureTestingModule({
      providers: [provideCodeMirrorConfig({}, withLintConfig())],
    });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'lint']);
  });
});
