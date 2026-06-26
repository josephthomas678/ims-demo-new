import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderSettlementViewComponent } from './sales-order-settlement-view.component';

describe('SalesOrderSettlementViewComponent', () => {
  let component: SalesOrderSettlementViewComponent;
  let fixture: ComponentFixture<SalesOrderSettlementViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderSettlementViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderSettlementViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
