import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockCheckVariationNewComponent } from './stock-check-variation-new.component';

describe('StockCheckVariationNewComponent', () => {
  let component: StockCheckVariationNewComponent;
  let fixture: ComponentFixture<StockCheckVariationNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockCheckVariationNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockCheckVariationNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
