import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrderSettlementListComponent } from './purchase-order-settlement-list.component';

describe('PurchaseOrderSettlementListComponent', () => {
  let component: PurchaseOrderSettlementListComponent;
  let fixture: ComponentFixture<PurchaseOrderSettlementListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrderSettlementListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseOrderSettlementListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
