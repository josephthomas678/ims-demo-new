import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderInvoiceFilterComponent } from './sales-order-invoice-filter.component';

describe('SalesOrderInvoiceFilterComponent', () => {
  let component: SalesOrderInvoiceFilterComponent;
  let fixture: ComponentFixture<SalesOrderInvoiceFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderInvoiceFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderInvoiceFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
