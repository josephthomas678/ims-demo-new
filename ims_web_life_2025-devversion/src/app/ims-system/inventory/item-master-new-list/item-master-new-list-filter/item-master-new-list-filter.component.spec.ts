import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemMasterNewListFilterComponent } from './item-master-new-list-filter.component';

describe('ItemMasterNewListFilterComponent', () => {
  let component: ItemMasterNewListFilterComponent;
  let fixture: ComponentFixture<ItemMasterNewListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemMasterNewListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemMasterNewListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
