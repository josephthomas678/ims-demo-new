import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerStatementListComponent } from './customer-statement-list.component';

describe('CustomerStatementListComponent', () => {
  let component: CustomerStatementListComponent;
  let fixture: ComponentFixture<CustomerStatementListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerStatementListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerStatementListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
