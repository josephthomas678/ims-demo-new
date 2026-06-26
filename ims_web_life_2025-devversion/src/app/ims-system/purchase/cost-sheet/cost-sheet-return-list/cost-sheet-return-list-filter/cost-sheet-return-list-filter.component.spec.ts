import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetReturnListFilterComponent } from './cost-sheet-return-list-filter.component';

describe('CostSheetReturnListFilterComponent', () => {
  let component: CostSheetReturnListFilterComponent;
  let fixture: ComponentFixture<CostSheetReturnListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetReturnListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetReturnListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
