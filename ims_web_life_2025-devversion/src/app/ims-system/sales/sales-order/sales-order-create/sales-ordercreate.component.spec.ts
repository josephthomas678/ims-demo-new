import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdercreateComponent } from './sales-ordercreate.component';

describe('SalesOrdercreateComponent', () => {
  let component: SalesOrdercreateComponent;
  let fixture: ComponentFixture<SalesOrdercreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdercreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdercreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
