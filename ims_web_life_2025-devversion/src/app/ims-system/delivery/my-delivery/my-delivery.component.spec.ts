import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyDeliveryComponent } from './my-delivery.component';

describe('MyDeliveryComponent', () => {
  let component: MyDeliveryComponent;
  let fixture: ComponentFixture<MyDeliveryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MyDeliveryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyDeliveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
