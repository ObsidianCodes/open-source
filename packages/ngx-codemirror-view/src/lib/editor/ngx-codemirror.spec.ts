import { TestBed } from '@angular/core/testing';
import { NgxCodemirror } from './ngx-codemirror';

describe('NgxCodemirror', () => {
  async function setup(value: string) {
    const fixture = TestBed.createComponent(NgxCodemirror);
    fixture.componentRef.setInput('value', value);
    await fixture.whenStable();
    return fixture;
  }

  it('renders the editor with the input value', async () => {
    const fixture = await setup('const a = 1;');
    const content = fixture.nativeElement.querySelector('.cm-content');
    expect(content?.textContent).toBe('const a = 1;');
  });
});
