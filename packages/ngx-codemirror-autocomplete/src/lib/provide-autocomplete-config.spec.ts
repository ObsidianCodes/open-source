import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorAutocompleteConfig } from './provide-autocomplete-config';

describe('provideCodeMirrorAutocompleteConfig', () => {
  it("registers the 'autocomplete' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorAutocompleteConfig()] });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['autocomplete']);
  });
});
