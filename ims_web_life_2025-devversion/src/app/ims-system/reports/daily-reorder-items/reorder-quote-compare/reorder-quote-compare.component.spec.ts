import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderQuoteCompareComponent } from './reorder-quote-compare.component';

describe('ReorderQuoteCompareComponent', () => {
  let component: ReorderQuoteCompareComponent;
  let fixture: ComponentFixture<ReorderQuoteCompareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderQuoteCompareComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderQuoteCompareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
