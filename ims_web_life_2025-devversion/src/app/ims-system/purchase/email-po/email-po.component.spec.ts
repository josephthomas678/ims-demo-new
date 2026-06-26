import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailPoComponent } from './email-po.component';

describe('EmailPoComponent', () => {
  let component: EmailPoComponent;
  let fixture: ComponentFixture<EmailPoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmailPoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmailPoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
