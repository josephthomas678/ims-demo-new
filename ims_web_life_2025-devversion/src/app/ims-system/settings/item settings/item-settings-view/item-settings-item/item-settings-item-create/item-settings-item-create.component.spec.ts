import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSettingsItemCreateComponent } from './item-settings-item-create.component';

describe('ItemSettingsItemCreateComponent', () => {
  let component: ItemSettingsItemCreateComponent;
  let fixture: ComponentFixture<ItemSettingsItemCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemSettingsItemCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemSettingsItemCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
