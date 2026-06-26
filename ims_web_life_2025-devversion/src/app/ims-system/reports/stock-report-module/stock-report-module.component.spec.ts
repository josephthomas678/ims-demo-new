import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockReportModuleComponent } from './stock-report-module.component';

describe('StockReportModuleComponent', () => {
  let component: StockReportModuleComponent;
  let fixture: ComponentFixture<StockReportModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockReportModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockReportModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
