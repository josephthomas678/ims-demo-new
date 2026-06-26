import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderItemsViewComponent } from './reorder-items-view.component';

describe('ReorderItemsViewComponent', () => {
  let component: ReorderItemsViewComponent;
  let fixture: ComponentFixture<ReorderItemsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderItemsViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderItemsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
