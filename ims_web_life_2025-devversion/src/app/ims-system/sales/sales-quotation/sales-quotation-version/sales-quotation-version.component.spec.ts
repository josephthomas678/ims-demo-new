import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesQuotationVersionComponent } from './sales-quotation-version.component';

describe('SalesQuotationVersionComponent', () => {
  let component: SalesQuotationVersionComponent;
  let fixture: ComponentFixture<SalesQuotationVersionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesQuotationVersionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesQuotationVersionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
