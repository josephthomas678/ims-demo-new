import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderCreateQuotationComponent } from './sales-order-create-quotation.component';

describe('SalesOrderCreateQuotationComponent', () => {
  let component: SalesOrderCreateQuotationComponent;
  let fixture: ComponentFixture<SalesOrderCreateQuotationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderCreateQuotationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderCreateQuotationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
