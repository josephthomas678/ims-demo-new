import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSettingsItemListComponent } from './item-settings-item-list.component';

describe('ItemSettingsItemListComponent', () => {
  let component: ItemSettingsItemListComponent;
  let fixture: ComponentFixture<ItemSettingsItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemSettingsItemListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemSettingsItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
