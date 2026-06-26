import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetReturnViewComponent } from './cost-sheet-return-view.component';

describe('CostSheetReturnViewComponent', () => {
  let component: CostSheetReturnViewComponent;
  let fixture: ComponentFixture<CostSheetReturnViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetReturnViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetReturnViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
