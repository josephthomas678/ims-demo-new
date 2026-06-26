import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSpecialPriceListComponent } from './item-special-price-list.component';

describe('ItemSpecialPriceListComponent', () => {
  let component: ItemSpecialPriceListComponent;
  let fixture: ComponentFixture<ItemSpecialPriceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemSpecialPriceListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemSpecialPriceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
