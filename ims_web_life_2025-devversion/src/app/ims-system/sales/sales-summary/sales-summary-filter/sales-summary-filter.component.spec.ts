import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesSummaryFilterComponent } from './sales-summary-filter.component';

describe('SalesSummaryFilterComponent', () => {
  let component: SalesSummaryFilterComponent;
  let fixture: ComponentFixture<SalesSummaryFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesSummaryFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesSummaryFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
