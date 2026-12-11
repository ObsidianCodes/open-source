import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withAutocompleteConfig } from './with-autocomplete-config';

describe('withAutocompleteConfig', () => {
  it("registers the 'autocomplete' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorConfig({}, withAutocompleteConfig())] });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'autocomplete']);
  });
});
