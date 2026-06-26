import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerAdvanceHistoryComponent } from './customer-advance-history.component';

describe('CustomerAdvanceHistoryComponent', () => {
  let component: CustomerAdvanceHistoryComponent;
  let fixture: ComponentFixture<CustomerAdvanceHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerAdvanceHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerAdvanceHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
