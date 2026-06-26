import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyStockStatusModuleComponent } from './daily-stock-status-module.component';

describe('DailyStockStatusModuleComponent', () => {
  let component: DailyStockStatusModuleComponent;
  let fixture: ComponentFixture<DailyStockStatusModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyStockStatusModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyStockStatusModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
