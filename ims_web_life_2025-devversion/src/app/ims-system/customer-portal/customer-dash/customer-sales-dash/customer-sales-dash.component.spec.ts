import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSalesDashComponent } from './customer-sales-dash.component';

describe('CustomerSalesDashComponent', () => {
  let component: CustomerSalesDashComponent;
  let fixture: ComponentFixture<CustomerSalesDashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerSalesDashComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerSalesDashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
