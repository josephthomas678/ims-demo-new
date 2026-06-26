import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminApprovalsListComponent } from './admin-approvals-list.component';

describe('AdminApprovalsListComponent', () => {
  let component: AdminApprovalsListComponent;
  let fixture: ComponentFixture<AdminApprovalsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminApprovalsListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminApprovalsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
