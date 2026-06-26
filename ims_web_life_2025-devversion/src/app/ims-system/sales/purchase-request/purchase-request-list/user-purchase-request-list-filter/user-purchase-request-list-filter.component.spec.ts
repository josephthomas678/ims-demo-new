import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPurchaseRequestListFilterComponent } from './user-purchase-request-list-filter.component';

describe('UserPurchaseRequestListFilterComponent', () => {
  let component: UserPurchaseRequestListFilterComponent;
  let fixture: ComponentFixture<UserPurchaseRequestListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserPurchaseRequestListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPurchaseRequestListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
