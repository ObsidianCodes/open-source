import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditorPage } from './editor-page';

describe('EditorPage', () => {
  let component: EditorPage;
  let fixture: ComponentFixture<EditorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditorPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EditorPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the sample code inside CodeMirror', () => {
    const content = fixture.nativeElement.querySelector('.cm-content') as HTMLElement | null;
    expect(content?.textContent).toContain('function greet(name)');
  });
});
