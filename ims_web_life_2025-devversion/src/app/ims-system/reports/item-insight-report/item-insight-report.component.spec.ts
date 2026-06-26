import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemInsightReportComponent } from './item-insight-report.component';

describe('ItemInsightReportComponent', () => {
  let component: ItemInsightReportComponent;
  let fixture: ComponentFixture<ItemInsightReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemInsightReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemInsightReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
