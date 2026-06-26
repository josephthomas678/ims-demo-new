import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetReturnListComponent } from './cost-sheet-return-list.component';

describe('CostSheetReturnListComponent', () => {
  let component: CostSheetReturnListComponent;
  let fixture: ComponentFixture<CostSheetReturnListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetReturnListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetReturnListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
