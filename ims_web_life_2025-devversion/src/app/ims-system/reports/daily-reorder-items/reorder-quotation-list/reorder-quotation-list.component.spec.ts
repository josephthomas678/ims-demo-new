import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderQuotationListComponent } from './reorder-quotation-list.component';

describe('ReorderQuotationListComponent', () => {
  let component: ReorderQuotationListComponent;
  let fixture: ComponentFixture<ReorderQuotationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderQuotationListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderQuotationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
