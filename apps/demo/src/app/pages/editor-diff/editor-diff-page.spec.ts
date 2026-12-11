import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EditorDiffPage } from './editor-diff-page';

describe('EditorDiffPage', () => {
  let component: EditorDiffPage;
  let fixture: ComponentFixture<EditorDiffPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditorDiffPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EditorDiffPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
