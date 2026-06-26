import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SqEmailTemplateComponent } from './sq-email-template.component';

describe('SqEmailTemplateComponent', () => {
  let component: SqEmailTemplateComponent;
  let fixture: ComponentFixture<SqEmailTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SqEmailTemplateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SqEmailTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
