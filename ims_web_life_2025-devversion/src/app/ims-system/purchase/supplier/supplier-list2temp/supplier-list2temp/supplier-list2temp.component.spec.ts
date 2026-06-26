import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierList2tempComponent } from './supplier-list2temp.component';

describe('SupplierList2tempComponent', () => {
  let component: SupplierList2tempComponent;
  let fixture: ComponentFixture<SupplierList2tempComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplierList2tempComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupplierList2tempComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
