import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesQuotationUpdateComponent } from './sales-quotation-update.component';

describe('SalesQuotationUpdateComponent', () => {
  let component: SalesQuotationUpdateComponent;
  let fixture: ComponentFixture<SalesQuotationUpdateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesQuotationUpdateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesQuotationUpdateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
