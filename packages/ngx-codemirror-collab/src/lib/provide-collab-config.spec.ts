import { TestBed } from '@angular/core/testing';
import { CODEMIRROR_FEATURES } from '@obsidiancodes/ngx-codemirror';
import { provideCodeMirrorCollabConfig } from './provide-collab-config';

describe('provideCodeMirrorCollabConfig', () => {
  it("registers the 'collab' feature", () => {
    TestBed.configureTestingModule({ providers: [provideCodeMirrorCollabConfig()] });
    expect(TestBed.inject(CODEMIRROR_FEATURES).map((f) => f.kind)).toEqual(['collab']);
  });
});
