import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockCheckListModuleComponent } from './stock-check-list-module.component';

describe('StockCheckListModuleComponent', () => {
  let component: StockCheckListModuleComponent;
  let fixture: ComponentFixture<StockCheckListModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockCheckListModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockCheckListModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
