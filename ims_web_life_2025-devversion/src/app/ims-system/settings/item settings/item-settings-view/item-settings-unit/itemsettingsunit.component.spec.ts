import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsettingsunitComponent } from './itemsettingsunit.component';

describe('ItemsettingsunitComponent', () => {
  let component: ItemsettingsunitComponent;
  let fixture: ComponentFixture<ItemsettingsunitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemsettingsunitComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsettingsunitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
