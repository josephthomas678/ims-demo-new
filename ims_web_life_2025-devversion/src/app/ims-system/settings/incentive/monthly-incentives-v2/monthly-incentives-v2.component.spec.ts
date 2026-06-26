import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyIncentivesV2Component } from './monthly-incentives-v2.component';

describe('MonthlyIncentivesV2Component', () => {
  let component: MonthlyIncentivesV2Component;
  let fixture: ComponentFixture<MonthlyIncentivesV2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonthlyIncentivesV2Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonthlyIncentivesV2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
