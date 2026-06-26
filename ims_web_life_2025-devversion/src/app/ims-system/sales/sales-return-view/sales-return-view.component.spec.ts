import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReturnViewComponent } from './sales-return-view.component';

describe('SalesReturnViewComponent', () => {
  let component: SalesReturnViewComponent;
  let fixture: ComponentFixture<SalesReturnViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesReturnViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReturnViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
