import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostSheetListComponent } from './cost-sheet-list.component';

describe('CostSheetListComponent', () => {
  let component: CostSheetListComponent;
  let fixture: ComponentFixture<CostSheetListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostSheetListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostSheetListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
