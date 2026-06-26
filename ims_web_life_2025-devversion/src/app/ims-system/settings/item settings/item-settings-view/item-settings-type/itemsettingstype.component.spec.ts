import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsettingstypeComponent } from './itemsettingstype.component';

describe('ItemsettingstypeComponent', () => {
  let component: ItemsettingstypeComponent;
  let fixture: ComponentFixture<ItemsettingstypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemsettingstypeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsettingstypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
