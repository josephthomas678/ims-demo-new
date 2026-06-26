import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReorderReportViewComponent } from './sales-reorder-report-view.component';

describe('SalesReorderReportViewComponent', () => {
  let component: SalesReorderReportViewComponent;
  let fixture: ComponentFixture<SalesReorderReportViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesReorderReportViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReorderReportViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
