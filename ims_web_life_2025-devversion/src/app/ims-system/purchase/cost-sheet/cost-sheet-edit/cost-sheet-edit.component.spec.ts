import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetEditComponent } from './cost-sheet-edit.component';

describe('CostSheetEditComponent', () => {
  let component: CostSheetEditComponent;
  let fixture: ComponentFixture<CostSheetEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
