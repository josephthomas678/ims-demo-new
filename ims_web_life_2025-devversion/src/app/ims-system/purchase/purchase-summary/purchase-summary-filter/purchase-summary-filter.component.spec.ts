import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseSummaryFilterComponent } from './purchase-summary-filter.component';

describe('PurchaseSummaryFilterComponent', () => {
  let component: PurchaseSummaryFilterComponent;
  let fixture: ComponentFixture<PurchaseSummaryFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseSummaryFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseSummaryFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
