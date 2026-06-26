import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditOutstandingComponent } from './credit-outstanding.component';

describe('CreditOutstandingComponent', () => {
  let component: CreditOutstandingComponent;
  let fixture: ComponentFixture<CreditOutstandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreditOutstandingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreditOutstandingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
