import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartsAgeReportComponent } from './parts-age-report.component';

describe('PartsAgeReportComponent', () => {
  let component: PartsAgeReportComponent;
  let fixture: ComponentFixture<PartsAgeReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartsAgeReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartsAgeReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
