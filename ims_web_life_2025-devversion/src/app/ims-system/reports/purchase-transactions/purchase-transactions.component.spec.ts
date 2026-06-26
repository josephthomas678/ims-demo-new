import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseTransactionsComponent } from './purchase-transactions.component';

describe('PurchaseTransactionsComponent', () => {
  let component: PurchaseTransactionsComponent;
  let fixture: ComponentFixture<PurchaseTransactionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseTransactionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
