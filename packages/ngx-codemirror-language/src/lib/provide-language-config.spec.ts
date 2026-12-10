import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorLanguageConfig } from './provide-language-config';

describe('provideCodeMirrorLanguageConfig', () => {
  it("registers the 'language' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorLanguageConfig()] });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['language']);
  });
});
