import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrderSettlementViewComponent } from './purchase-order-settlement-view.component';

describe('PurchaseOrderSettlementViewComponent', () => {
  let component: PurchaseOrderSettlementViewComponent;
  let fixture: ComponentFixture<PurchaseOrderSettlementViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrderSettlementViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseOrderSettlementViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
