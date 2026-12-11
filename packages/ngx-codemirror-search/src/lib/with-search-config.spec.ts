import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withSearchConfig } from './with-search-config';

describe('withSearchConfig', () => {
  it("registers the 'search' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorConfig({}, withSearchConfig())] });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'search']);
  });
});
