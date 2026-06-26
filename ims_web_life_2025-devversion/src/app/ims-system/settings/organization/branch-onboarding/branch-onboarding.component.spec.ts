import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchOnboardingComponent } from './branch-onboarding.component';

describe('BranchOnboardingComponent', () => {
  let component: BranchOnboardingComponent;
  let fixture: ComponentFixture<BranchOnboardingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchOnboardingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchOnboardingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
