import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostsheetapprovalComponent } from './costsheetapproval.component';

describe('CostsheetapprovalComponent', () => {
  let component: CostsheetapprovalComponent;
  let fixture: ComponentFixture<CostsheetapprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostsheetapprovalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostsheetapprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
