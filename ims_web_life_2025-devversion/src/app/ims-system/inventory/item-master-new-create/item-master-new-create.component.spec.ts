import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemMasterNewCreateComponent } from './item-master-new-create.component';

describe('ItemMasterNewCreateComponent', () => {
  let component: ItemMasterNewCreateComponent;
  let fixture: ComponentFixture<ItemMasterNewCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemMasterNewCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemMasterNewCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
