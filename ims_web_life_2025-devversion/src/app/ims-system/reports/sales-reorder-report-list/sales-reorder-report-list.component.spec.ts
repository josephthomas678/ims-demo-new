import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReorderReportListComponent } from './sales-reorder-report-list.component';

describe('SalesReorderReportListComponent', () => {
  let component: SalesReorderReportListComponent;
  let fixture: ComponentFixture<SalesReorderReportListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesReorderReportListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReorderReportListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
