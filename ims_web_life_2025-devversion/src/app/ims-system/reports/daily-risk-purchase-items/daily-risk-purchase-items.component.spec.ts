import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyRiskPurchaseItemsComponent } from './daily-risk-purchase-items.component';

describe('DailyRiskPurchaseItemsComponent', () => {
  let component: DailyRiskPurchaseItemsComponent;
  let fixture: ComponentFixture<DailyRiskPurchaseItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyRiskPurchaseItemsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyRiskPurchaseItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
