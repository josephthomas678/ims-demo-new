import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderVendorViewComponent } from './reorder-vendor-view.component';

describe('ReorderVendorViewComponent', () => {
  let component: ReorderVendorViewComponent;
  let fixture: ComponentFixture<ReorderVendorViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderVendorViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderVendorViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
