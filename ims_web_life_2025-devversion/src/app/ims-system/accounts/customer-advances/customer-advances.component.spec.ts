import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerAdvancesComponent } from './customer-advances.component';

describe('CustomerAdvancesComponent', () => {
  let component: CustomerAdvancesComponent;
  let fixture: ComponentFixture<CustomerAdvancesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerAdvancesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerAdvancesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
