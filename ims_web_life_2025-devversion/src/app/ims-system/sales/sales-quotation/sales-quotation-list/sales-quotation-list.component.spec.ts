import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesQuotationListComponent } from './sales-quotation-list.component';

describe('SalesQuotationListComponent', () => {
  let component: SalesQuotationListComponent;
  let fixture: ComponentFixture<SalesQuotationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesQuotationListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesQuotationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
