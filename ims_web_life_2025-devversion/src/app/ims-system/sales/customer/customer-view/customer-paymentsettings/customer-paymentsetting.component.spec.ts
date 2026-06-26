import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerPaymentsettingComponent } from './customer-paymentsetting.component';

describe('CustomerPaymentsettingComponent', () => {
  let component: CustomerPaymentsettingComponent;
  let fixture: ComponentFixture<CustomerPaymentsettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerPaymentsettingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerPaymentsettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
