import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsettingsbrandComponent } from './itemsettingsbrand.component';

describe('ItemsettingsbrandComponent', () => {
  let component: ItemsettingsbrandComponent;
  let fixture: ComponentFixture<ItemsettingsbrandComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemsettingsbrandComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsettingsbrandComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
