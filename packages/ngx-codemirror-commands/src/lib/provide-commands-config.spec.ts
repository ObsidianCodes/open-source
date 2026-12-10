import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorCommandsConfig } from './provide-commands-config';

describe('provideCodeMirrorCommandsConfig', () => {
  it("registers the 'commands' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorCommandsConfig()] });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['commands']);
  });
});
