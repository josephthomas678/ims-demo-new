import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountOneModuleComponent } from './count-one-module.component';

describe('CountOneModuleComponent', () => {
  let component: CountOneModuleComponent;
  let fixture: ComponentFixture<CountOneModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CountOneModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CountOneModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
