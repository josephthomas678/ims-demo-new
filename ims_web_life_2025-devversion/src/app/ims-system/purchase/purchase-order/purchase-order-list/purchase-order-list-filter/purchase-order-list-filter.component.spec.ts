import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrderListFilterComponent } from './purchase-order-list-filter.component';

describe('PurchaseOrderListFilterComponent', () => {
  let component: PurchaseOrderListFilterComponent;
  let fixture: ComponentFixture<PurchaseOrderListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrderListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseOrderListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
