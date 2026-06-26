import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetReturnComponent } from './cost-sheet-return.component';

describe('CostSheetReturnComponent', () => {
  let component: CostSheetReturnComponent;
  let fixture: ComponentFixture<CostSheetReturnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetReturnComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
