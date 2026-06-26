import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrderSettlementCreateComponent } from './purchase-order-settlement-create.component';

describe('PurchaseOrderSettlementCreateComponent', () => {
  let component: PurchaseOrderSettlementCreateComponent;
  let fixture: ComponentFixture<PurchaseOrderSettlementCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrderSettlementCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseOrderSettlementCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
