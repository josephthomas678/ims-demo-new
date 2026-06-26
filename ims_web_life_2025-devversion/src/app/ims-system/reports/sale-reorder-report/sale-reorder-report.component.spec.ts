import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaleReorderReportComponent } from './sale-reorder-report.component';

describe('SaleReorderReportComponent', () => {
  let component: SaleReorderReportComponent;
  let fixture: ComponentFixture<SaleReorderReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SaleReorderReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaleReorderReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
