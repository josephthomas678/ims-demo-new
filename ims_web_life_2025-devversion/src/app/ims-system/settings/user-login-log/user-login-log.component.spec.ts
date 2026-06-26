import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserLoginLogComponent } from './user-login-log.component';

describe('UserLoginLogComponent', () => {
  let component: UserLoginLogComponent;
  let fixture: ComponentFixture<UserLoginLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserLoginLogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserLoginLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
