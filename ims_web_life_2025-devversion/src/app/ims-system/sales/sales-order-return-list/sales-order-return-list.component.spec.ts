import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderReturnListComponent } from './sales-order-return-list.component';

describe('SalesOrderReturnListComponent', () => {
  let component: SalesOrderReturnListComponent;
  let fixture: ComponentFixture<SalesOrderReturnListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderReturnListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderReturnListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
