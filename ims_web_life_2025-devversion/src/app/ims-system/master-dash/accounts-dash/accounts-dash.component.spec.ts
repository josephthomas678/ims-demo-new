import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountsDashComponent } from './accounts-dash.component';

describe('AccountsDashComponent', () => {
  let component: AccountsDashComponent;
  let fixture: ComponentFixture<AccountsDashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AccountsDashComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountsDashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
