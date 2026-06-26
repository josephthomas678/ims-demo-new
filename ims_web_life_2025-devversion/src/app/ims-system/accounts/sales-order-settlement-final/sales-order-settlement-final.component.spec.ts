import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderSettlementFinalComponent } from './sales-order-settlement-final.component';

describe('SalesOrderSettlementFinalComponent', () => {
  let component: SalesOrderSettlementFinalComponent;
  let fixture: ComponentFixture<SalesOrderSettlementFinalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderSettlementFinalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderSettlementFinalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
