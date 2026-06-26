import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HourlySalesReportComponent } from './hourly-sales-report.component';

describe('HourlySalesReportComponent', () => {
  let component: HourlySalesReportComponent;
  let fixture: ComponentFixture<HourlySalesReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HourlySalesReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HourlySalesReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
