import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemMasterNewListComponent } from './item-master-new-list.component';

describe('ItemMasterNewListComponent', () => {
  let component: ItemMasterNewListComponent;
  let fixture: ComponentFixture<ItemMasterNewListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemMasterNewListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemMasterNewListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
