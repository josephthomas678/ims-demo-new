import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderItemsReportComponent } from './reorder-items-report.component';

describe('ReorderItemsReportComponent', () => {
  let component: ReorderItemsReportComponent;
  let fixture: ComponentFixture<ReorderItemsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderItemsReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderItemsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
