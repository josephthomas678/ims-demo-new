import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierPaymentsettingsComponent } from './supplier-paymentsettings.component';

describe('SupplierPaymentsettingsComponent', () => {
  let component: SupplierPaymentsettingsComponent;
  let fixture: ComponentFixture<SupplierPaymentsettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierPaymentsettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupplierPaymentsettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
