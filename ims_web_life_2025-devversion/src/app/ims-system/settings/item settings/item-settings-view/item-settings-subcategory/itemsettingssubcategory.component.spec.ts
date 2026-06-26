import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsettingssubcategoryComponent } from './itemsettingssubcategory.component';

describe('ItemsettingssubcategoryComponent', () => {
  let component: ItemsettingssubcategoryComponent;
  let fixture: ComponentFixture<ItemsettingssubcategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemsettingssubcategoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsettingssubcategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
