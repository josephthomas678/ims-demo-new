import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseDashComponent } from './purchase-dash.component';

describe('PurchaseDashComponent', () => {
  let component: PurchaseDashComponent;
  let fixture: ComponentFixture<PurchaseDashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseDashComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseDashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
