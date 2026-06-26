import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderReturnListFilterComponent } from './sales-order-return-list-filter.component';

describe('SalesOrderReturnListFilterComponent', () => {
  let component: SalesOrderReturnListFilterComponent;
  let fixture: ComponentFixture<SalesOrderReturnListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderReturnListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderReturnListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
