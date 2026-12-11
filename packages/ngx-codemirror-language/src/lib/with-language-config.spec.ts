import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withLanguageConfig } from './with-language-config';

describe('withLanguageConfig', () => {
  it("registers the 'language' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorConfig({}, withLanguageConfig())] });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'language']);
  });
});
