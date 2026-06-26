import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemQueryListFilterComponent } from './item-query-list-filter.component';

describe('ItemQueryListFilterComponent', () => {
  let component: ItemQueryListFilterComponent;
  let fixture: ComponentFixture<ItemQueryListFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemQueryListFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemQueryListFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
