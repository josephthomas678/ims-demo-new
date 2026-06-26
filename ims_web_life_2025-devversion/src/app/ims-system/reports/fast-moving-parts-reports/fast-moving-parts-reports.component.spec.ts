import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FastMovingPartsReportsComponent } from './fast-moving-parts-reports.component';

describe('FastMovingPartsReportsComponent', () => {
  let component: FastMovingPartsReportsComponent;
  let fixture: ComponentFixture<FastMovingPartsReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FastMovingPartsReportsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FastMovingPartsReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
