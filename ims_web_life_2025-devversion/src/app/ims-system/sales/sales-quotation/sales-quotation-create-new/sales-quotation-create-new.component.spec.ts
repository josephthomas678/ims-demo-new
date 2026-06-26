import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesQuotationCreateNewComponent } from './sales-quotation-create-new.component';

describe('SalesQuotationCreateNewComponent', () => {
  let component: SalesQuotationCreateNewComponent;
  let fixture: ComponentFixture<SalesQuotationCreateNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesQuotationCreateNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesQuotationCreateNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
