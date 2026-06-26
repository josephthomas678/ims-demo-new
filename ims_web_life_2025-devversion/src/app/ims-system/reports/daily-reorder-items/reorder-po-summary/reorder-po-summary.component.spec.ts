import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderPoSummaryComponent } from './reorder-po-summary.component';

describe('ReorderPoSummaryComponent', () => {
  let component: ReorderPoSummaryComponent;
  let fixture: ComponentFixture<ReorderPoSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderPoSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderPoSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
