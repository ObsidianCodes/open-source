import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withCommandsConfig } from './with-commands-config';

describe('withCommandsConfig', () => {
  it("registers the 'commands' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorConfig({}, withCommandsConfig())] });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'commands']);
  });
});
