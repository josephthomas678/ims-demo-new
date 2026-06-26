import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderlistComponent } from './sales-orderlist.component';

describe('SalesOrderlistComponent', () => {
  let component: SalesOrderlistComponent;
  let fixture: ComponentFixture<SalesOrderlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrderlistComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrderlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
