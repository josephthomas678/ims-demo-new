import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTakingVariationComponent } from './stock-taking-variation.component';

describe('StockTakingVariationComponent', () => {
  let component: StockTakingVariationComponent;
  let fixture: ComponentFixture<StockTakingVariationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTakingVariationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockTakingVariationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
