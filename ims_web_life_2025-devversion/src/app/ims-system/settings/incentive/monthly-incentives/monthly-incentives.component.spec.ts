import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyIncentivesComponent } from './monthly-incentives.component';

describe('MonthlyIncentivesComponent', () => {
  let component: MonthlyIncentivesComponent;
  let fixture: ComponentFixture<MonthlyIncentivesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonthlyIncentivesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonthlyIncentivesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
