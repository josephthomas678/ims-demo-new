import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerReturnInvoiceViewComponent } from './customer-return-invoice-view.component';

describe('CustomerReturnInvoiceViewComponent', () => {
  let component: CustomerReturnInvoiceViewComponent;
  let fixture: ComponentFixture<CustomerReturnInvoiceViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerReturnInvoiceViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerReturnInvoiceViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
