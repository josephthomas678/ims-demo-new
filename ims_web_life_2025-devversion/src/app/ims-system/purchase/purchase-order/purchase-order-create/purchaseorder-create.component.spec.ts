import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseorderCreateComponent } from './purchaseorder-create.component';

describe('PurchaseorderCreateComponent', () => {
  let component: PurchaseorderCreateComponent;
  let fixture: ComponentFixture<PurchaseorderCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseorderCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseorderCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
