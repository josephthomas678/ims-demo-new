import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockCheckModuleComponent } from './stock-check-module.component';

describe('StockCheckModuleComponent', () => {
  let component: StockCheckModuleComponent;
  let fixture: ComponentFixture<StockCheckModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockCheckModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockCheckModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
