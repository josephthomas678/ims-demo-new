import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchIncentiveComponent } from './branch-incentive.component';

describe('BranchIncentiveComponent', () => {
  let component: BranchIncentiveComponent;
  let fixture: ComponentFixture<BranchIncentiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchIncentiveComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchIncentiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
