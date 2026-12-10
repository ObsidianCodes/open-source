import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorSearchConfig } from './provide-search-config';

describe('provideCodeMirrorSearchConfig', () => {
  it("registers the 'search' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorSearchConfig()] });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['search']);
  });
});
