import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerAddresssettingComponent } from './customer-addresssetting.component';

describe('CustomerAddresssettingComponent', () => {
  let component: CustomerAddresssettingComponent;
  let fixture: ComponentFixture<CustomerAddresssettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerAddresssettingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerAddresssettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
