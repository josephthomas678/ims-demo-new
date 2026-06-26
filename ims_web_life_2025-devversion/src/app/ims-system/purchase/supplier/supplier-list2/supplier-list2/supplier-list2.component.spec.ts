import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierList2Component } from './supplier-list2.component';

describe('SupplierList2Component', () => {
  let component: SupplierList2Component;
  let fixture: ComponentFixture<SupplierList2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierList2Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupplierList2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
