import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSettingsItemEditComponent } from './item-settings-item-edit.component';

describe('ItemSettingsItemEditComponent', () => {
  let component: ItemSettingsItemEditComponent;
  let fixture: ComponentFixture<ItemSettingsItemEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemSettingsItemEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemSettingsItemEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
