import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosalesOverviewReportComponent } from './posales-overview-report.component';

describe('PosalesOverviewReportComponent', () => {
  let component: PosalesOverviewReportComponent;
  let fixture: ComponentFixture<PosalesOverviewReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PosalesOverviewReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PosalesOverviewReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
