import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseapprovalComponent } from './purchaseapproval.component';

describe('PurchaseapprovalComponent', () => {
  let component: PurchaseapprovalComponent;
  let fixture: ComponentFixture<PurchaseapprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseapprovalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseapprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
