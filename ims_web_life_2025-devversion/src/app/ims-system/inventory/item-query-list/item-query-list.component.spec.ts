import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemQueryListComponent } from './item-query-list.component';

describe('ItemQueryListComponent', () => {
  let component: ItemQueryListComponent;
  let fixture: ComponentFixture<ItemQueryListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemQueryListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemQueryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
