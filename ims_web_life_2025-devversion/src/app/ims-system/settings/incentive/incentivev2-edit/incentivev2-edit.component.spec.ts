import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Incentivev2EditComponent } from './incentivev2-edit.component';

describe('Incentivev2EditComponent', () => {
  let component: Incentivev2EditComponent;
  let fixture: ComponentFixture<Incentivev2EditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Incentivev2EditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Incentivev2EditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
