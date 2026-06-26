import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsettingscategoryComponent } from './itemsettingscategory.component';

describe('ItemsettingscategoryComponent', () => {
  let component: ItemsettingscategoryComponent;
  let fixture: ComponentFixture<ItemsettingscategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemsettingscategoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemsettingscategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
