import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderSettlementCreateComponent } from './sales-order-settlement-create.component';

describe('SalesOrderSettlementCreateComponent', () => {
  let component: SalesOrderSettlementCreateComponent;
  let fixture: ComponentFixture<SalesOrderSettlementCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderSettlementCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderSettlementCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
