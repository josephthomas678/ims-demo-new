import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountThreeModuleComponent } from './count-three-module.component';

describe('CountThreeModuleComponent', () => {
  let component: CountThreeModuleComponent;
  let fixture: ComponentFixture<CountThreeModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CountThreeModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CountThreeModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
