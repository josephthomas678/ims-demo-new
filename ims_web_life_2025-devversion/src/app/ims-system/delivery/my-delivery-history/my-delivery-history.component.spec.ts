import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyDeliveryHistoryComponent } from './my-delivery-history.component';

describe('MyDeliveryHistoryComponent', () => {
  let component: MyDeliveryHistoryComponent;
  let fixture: ComponentFixture<MyDeliveryHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MyDeliveryHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyDeliveryHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
