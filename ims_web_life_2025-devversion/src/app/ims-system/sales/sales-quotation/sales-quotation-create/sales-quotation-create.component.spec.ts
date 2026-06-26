import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesQuotationCreateComponent } from './sales-quotation-create.component';

describe('SalesQuotationCreateComponent', () => {
  let component: SalesQuotationCreateComponent;
  let fixture: ComponentFixture<SalesQuotationCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesQuotationCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesQuotationCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
