import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderSettlementListComponent } from './sales-order-settlement-list.component';

describe('SalesOrderSettlementListComponent', () => {
  let component: SalesOrderSettlementListComponent;
  let fixture: ComponentFixture<SalesOrderSettlementListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderSettlementListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderSettlementListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
