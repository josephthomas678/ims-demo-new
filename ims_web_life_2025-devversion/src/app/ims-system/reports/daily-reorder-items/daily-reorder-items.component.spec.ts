import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyReorderItemsComponent } from './daily-reorder-items.component';

describe('DailyReorderItemsComponent', () => {
  let component: DailyReorderItemsComponent;
  let fixture: ComponentFixture<DailyReorderItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyReorderItemsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyReorderItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
