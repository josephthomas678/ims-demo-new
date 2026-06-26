import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyRiskItemsSettingsComponent } from './daily-risk-items-settings.component';

describe('DailyRiskItemsSettingsComponent', () => {
  let component: DailyRiskItemsSettingsComponent;
  let fixture: ComponentFixture<DailyRiskItemsSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyRiskItemsSettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyRiskItemsSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
