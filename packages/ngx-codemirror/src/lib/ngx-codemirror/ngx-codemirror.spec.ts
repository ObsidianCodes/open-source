import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxCodemirror } from './ngx-codemirror';

describe('NgxCodemirror', () => {
  let component: NgxCodemirror;
  let fixture: ComponentFixture<NgxCodemirror>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgxCodemirror],
    }).compileComponents();

    fixture = TestBed.createComponent(NgxCodemirror);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
