import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemHistoryReportComponent } from './item-history-report.component';

describe('ItemHistoryReportComponent', () => {
  let component: ItemHistoryReportComponent;
  let fixture: ComponentFixture<ItemHistoryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemHistoryReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemHistoryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
