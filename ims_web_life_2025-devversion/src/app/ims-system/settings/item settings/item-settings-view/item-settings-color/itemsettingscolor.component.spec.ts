import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsettingscolorComponent } from './itemsettingscolor.component';

describe('ItemsettingscolorComponent', () => {
  let component: ItemsettingscolorComponent;
  let fixture: ComponentFixture<ItemsettingscolorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemsettingscolorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsettingscolorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
