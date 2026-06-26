import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetCreateComponent } from './cost-sheet-create.component';

describe('CostSheetCreateComponent', () => {
  let component: CostSheetCreateComponent;
  let fixture: ComponentFixture<CostSheetCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
