import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerInvoiceViewComponent } from './customer-invoice-view.component';

describe('CustomerInvoiceViewComponent', () => {
  let component: CustomerInvoiceViewComponent;
  let fixture: ComponentFixture<CustomerInvoiceViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerInvoiceViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerInvoiceViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
