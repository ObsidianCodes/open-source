import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_CONFIG, provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withCollabConfig } from './with-collab-config';

describe('withCollabConfig', () => {
  it("registers the 'collab' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorConfig({}, withCollabConfig())] });
    expect(TestBed.inject(CODEMIRROR_CONFIG).features.map((f) => f.kind)).toEqual(['core', 'collab']);
  });
});
