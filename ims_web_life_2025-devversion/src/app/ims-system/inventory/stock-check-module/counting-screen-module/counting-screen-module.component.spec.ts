import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountingScreenModuleComponent } from './counting-screen-module.component';

describe('CountingScreenModuleComponent', () => {
  let component: CountingScreenModuleComponent;
  let fixture: ComponentFixture<CountingScreenModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CountingScreenModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CountingScreenModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
