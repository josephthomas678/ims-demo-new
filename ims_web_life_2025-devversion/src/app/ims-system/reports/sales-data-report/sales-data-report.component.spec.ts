import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesDataReportComponent } from './sales-data-report.component';

describe('SalesDataReportComponent', () => {
  let component: SalesDataReportComponent;
  let fixture: ComponentFixture<SalesDataReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesDataReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesDataReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
