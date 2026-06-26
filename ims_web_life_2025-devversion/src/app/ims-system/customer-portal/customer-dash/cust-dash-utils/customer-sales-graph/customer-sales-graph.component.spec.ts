import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSalesGraphComponent } from './customer-sales-graph.component';

describe('CustomerSalesGraphComponent', () => {
  let component: CustomerSalesGraphComponent;
  let fixture: ComponentFixture<CustomerSalesGraphComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerSalesGraphComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerSalesGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
