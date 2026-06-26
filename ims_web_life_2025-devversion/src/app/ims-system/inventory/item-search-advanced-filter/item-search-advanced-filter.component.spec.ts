import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSearchAdvancedFilterComponent } from './item-search-advanced-filter.component';

describe('ItemSearchAdvancedFilterComponent', () => {
  let component: ItemSearchAdvancedFilterComponent;
  let fixture: ComponentFixture<ItemSearchAdvancedFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemSearchAdvancedFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemSearchAdvancedFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
