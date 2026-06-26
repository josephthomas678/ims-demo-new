import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemMasterUpdateComponent } from './item-master-update.component';

describe('ItemMasterUpdateComponent', () => {
  let component: ItemMasterUpdateComponent;
  let fixture: ComponentFixture<ItemMasterUpdateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemMasterUpdateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemMasterUpdateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
