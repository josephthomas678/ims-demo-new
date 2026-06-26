import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IncentiveMonthCalenderComponent } from './incentive-month-calender.component';

describe('IncentiveMonthCalenderComponent', () => {
  let component: IncentiveMonthCalenderComponent;
  let fixture: ComponentFixture<IncentiveMonthCalenderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IncentiveMonthCalenderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IncentiveMonthCalenderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
