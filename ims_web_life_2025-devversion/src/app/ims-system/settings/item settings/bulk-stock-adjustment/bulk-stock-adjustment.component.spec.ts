import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkStockAdjustmentComponent } from './bulk-stock-adjustment.component';

describe('BulkStockAdjustmentComponent', () => {
  let component: BulkStockAdjustmentComponent;
  let fixture: ComponentFixture<BulkStockAdjustmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkStockAdjustmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkStockAdjustmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
