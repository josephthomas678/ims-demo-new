import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderReceiptListComponent } from './sales-order-receipt-list.component';

describe('SalesOrderReceiptListComponent', () => {
  let component: SalesOrderReceiptListComponent;
  let fixture: ComponentFixture<SalesOrderReceiptListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderReceiptListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderReceiptListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
