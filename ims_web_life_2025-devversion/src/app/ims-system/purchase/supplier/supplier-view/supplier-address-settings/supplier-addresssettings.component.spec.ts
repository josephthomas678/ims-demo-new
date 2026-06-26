import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierAddresssettingsComponent } from './supplier-addresssettings.component';

describe('SupplierAddresssettingsComponent', () => {
  let component: SupplierAddresssettingsComponent;
  let fixture: ComponentFixture<SupplierAddresssettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierAddresssettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupplierAddresssettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
