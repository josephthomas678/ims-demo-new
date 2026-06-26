import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskPurchaseListComponent } from './risk-purchase-list.component';

describe('RiskPurchaseListComponent', () => {
  let component: RiskPurchaseListComponent;
  let fixture: ComponentFixture<RiskPurchaseListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RiskPurchaseListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RiskPurchaseListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
