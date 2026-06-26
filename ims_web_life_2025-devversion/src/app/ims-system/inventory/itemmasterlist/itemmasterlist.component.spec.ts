import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemmasterlistComponent } from './itemmasterlist.component';

describe('ItemmasterlistComponent', () => {
  let component: ItemmasterlistComponent;
  let fixture: ComponentFixture<ItemmasterlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemmasterlistComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemmasterlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
