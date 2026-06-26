import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesQuotationListFilterComponent } from './sales-quotation-list-filter.component';

describe('SalesQuotationListFilterComponent', () => {
  let component: SalesQuotationListFilterComponent;
  let fixture: ComponentFixture<SalesQuotationListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesQuotationListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesQuotationListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
