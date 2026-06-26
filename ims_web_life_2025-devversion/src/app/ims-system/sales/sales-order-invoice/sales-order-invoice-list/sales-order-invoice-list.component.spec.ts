import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderInvoiceListComponent } from './sales-order-invoice-list.component';

describe('SalesOrderInvoiceListComponent', () => {
  let component: SalesOrderInvoiceListComponent;
  let fixture: ComponentFixture<SalesOrderInvoiceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderInvoiceListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderInvoiceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
