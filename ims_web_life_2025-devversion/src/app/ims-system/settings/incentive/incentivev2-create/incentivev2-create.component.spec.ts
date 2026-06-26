import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Incentivev2CreateComponent } from './incentivev2-create.component';

describe('Incentivev2CreateComponent', () => {
  let component: Incentivev2CreateComponent;
  let fixture: ComponentFixture<Incentivev2CreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Incentivev2CreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Incentivev2CreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
