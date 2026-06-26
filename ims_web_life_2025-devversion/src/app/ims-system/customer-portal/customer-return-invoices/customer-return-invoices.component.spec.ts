import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerReturnInvoicesComponent } from './customer-return-invoices.component';

describe('CustomerReturnInvoicesComponent', () => {
  let component: CustomerReturnInvoicesComponent;
  let fixture: ComponentFixture<CustomerReturnInvoicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerReturnInvoicesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerReturnInvoicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
