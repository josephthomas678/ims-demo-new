import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostsheetapprovalListComponent } from './costsheetapproval-list.component';

describe('CostsheetapprovalListComponent', () => {
  let component: CostsheetapprovalListComponent;
  let fixture: ComponentFixture<CostsheetapprovalListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostsheetapprovalListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostsheetapprovalListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
