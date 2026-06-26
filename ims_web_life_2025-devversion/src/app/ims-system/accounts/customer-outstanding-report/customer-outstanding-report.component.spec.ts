import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOutstandingReportComponent } from './customer-outstanding-report.component';

describe('CustomerOutstandingReportComponent', () => {
  let component: CustomerOutstandingReportComponent;
  let fixture: ComponentFixture<CustomerOutstandingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerOutstandingReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOutstandingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
