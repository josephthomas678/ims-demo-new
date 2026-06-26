import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountingListModuleComponent } from './counting-list-module.component';

describe('CountingListModuleComponent', () => {
  let component: CountingListModuleComponent;
  let fixture: ComponentFixture<CountingListModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CountingListModuleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CountingListModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
