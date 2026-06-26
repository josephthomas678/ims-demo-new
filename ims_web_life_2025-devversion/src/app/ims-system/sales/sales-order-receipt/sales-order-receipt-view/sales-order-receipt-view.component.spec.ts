import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderReceiptViewComponent } from './sales-order-receipt-view.component';

describe('SalesOrderReceiptViewComponent', () => {
  let component: SalesOrderReceiptViewComponent;
  let fixture: ComponentFixture<SalesOrderReceiptViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderReceiptViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderReceiptViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
