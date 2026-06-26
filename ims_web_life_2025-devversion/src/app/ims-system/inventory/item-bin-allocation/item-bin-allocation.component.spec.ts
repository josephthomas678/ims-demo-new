import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemBinAllocationComponent } from './item-bin-allocation.component';

describe('ItemBinAllocationComponent', () => {
  let component: ItemBinAllocationComponent;
  let fixture: ComponentFixture<ItemBinAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemBinAllocationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemBinAllocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
