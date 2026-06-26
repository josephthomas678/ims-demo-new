import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostsheetReturnApprovalComponent } from './costsheet-return-approval.component';

describe('CostsheetReturnApprovalComponent', () => {
  let component: CostsheetReturnApprovalComponent;
  let fixture: ComponentFixture<CostsheetReturnApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostsheetReturnApprovalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CostsheetReturnApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
