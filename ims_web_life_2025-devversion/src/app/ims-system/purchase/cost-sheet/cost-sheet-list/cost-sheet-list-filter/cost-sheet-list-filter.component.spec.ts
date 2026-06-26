import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetListFilterComponent } from './cost-sheet-list-filter.component';

describe('CostSheetListFilterComponent', () => {
  let component: CostSheetListFilterComponent;
  let fixture: ComponentFixture<CostSheetListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
