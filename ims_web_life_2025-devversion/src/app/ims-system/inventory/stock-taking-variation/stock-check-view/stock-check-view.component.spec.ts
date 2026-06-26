import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockCheckViewComponent } from './stock-check-view.component';

describe('StockCheckViewComponent', () => {
  let component: StockCheckViewComponent;
  let fixture: ComponentFixture<StockCheckViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockCheckViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockCheckViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
