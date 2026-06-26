import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReorderSettingsComponent } from './sales-reorder-settings.component';

describe('SalesReorderSettingsComponent', () => {
  let component: SalesReorderSettingsComponent;
  let fixture: ComponentFixture<SalesReorderSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesReorderSettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReorderSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
