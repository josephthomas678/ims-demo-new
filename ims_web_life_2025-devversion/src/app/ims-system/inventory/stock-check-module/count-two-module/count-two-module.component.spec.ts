import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountTwoModuleComponent } from './count-two-module.component';

describe('CountTwoModuleComponent', () => {
  let component: CountTwoModuleComponent;
  let fixture: ComponentFixture<CountTwoModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CountTwoModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CountTwoModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
