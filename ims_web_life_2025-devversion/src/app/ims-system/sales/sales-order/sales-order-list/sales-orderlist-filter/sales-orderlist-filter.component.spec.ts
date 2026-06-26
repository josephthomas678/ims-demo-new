import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderlistFilterComponent } from './sales-orderlist-filter.component';

describe('SalesOrderlistFilterComponent', () => {
  let component: SalesOrderlistFilterComponent;
  let fixture: ComponentFixture<SalesOrderlistFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderlistFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderlistFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
