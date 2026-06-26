import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReturnApprovalComponent } from './sales-return-approval.component';

describe('SalesReturnApprovalComponent', () => {
  let component: SalesReturnApprovalComponent;
  let fixture: ComponentFixture<SalesReturnApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesReturnApprovalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReturnApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
