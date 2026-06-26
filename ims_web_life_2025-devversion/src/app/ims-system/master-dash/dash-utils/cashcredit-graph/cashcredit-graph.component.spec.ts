import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashcreditGraphComponent } from './cashcredit-graph.component';

describe('CashcreditGraphComponent', () => {
  let component: CashcreditGraphComponent;
  let fixture: ComponentFixture<CashcreditGraphComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CashcreditGraphComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CashcreditGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
