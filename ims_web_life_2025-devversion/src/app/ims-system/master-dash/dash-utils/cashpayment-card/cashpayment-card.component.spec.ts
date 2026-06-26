import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashpaymentCardComponent } from './cashpayment-card.component';

describe('CashpaymentCardComponent', () => {
  let component: CashpaymentCardComponent;
  let fixture: ComponentFixture<CashpaymentCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CashpaymentCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CashpaymentCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
