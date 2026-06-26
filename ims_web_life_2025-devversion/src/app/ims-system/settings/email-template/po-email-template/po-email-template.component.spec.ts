import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoEmailTemplateComponent } from './po-email-template.component';

describe('PoEmailTemplateComponent', () => {
  let component: PoEmailTemplateComponent;
  let fixture: ComponentFixture<PoEmailTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoEmailTemplateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoEmailTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
