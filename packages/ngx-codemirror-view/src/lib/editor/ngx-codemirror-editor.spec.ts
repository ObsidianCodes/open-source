import { TestBed } from '@angular/core/testing';
import { NgxCodemirrorEditor } from './ngx-codemirror-editor';

describe('NgxCodemirrorEditor', () => {
  async function setup(content: string) {
    const fixture = TestBed.createComponent(NgxCodemirrorEditor);
    fixture.componentRef.setInput('content', content);
    await fixture.whenStable();
    return fixture;
  }

  it('renders the editor with the input content', async () => {
    const fixture = await setup('const a = 1;');
    const content = fixture.nativeElement.querySelector('.cm-content');
    expect(content?.textContent).toBe('const a = 1;');
  });
});
