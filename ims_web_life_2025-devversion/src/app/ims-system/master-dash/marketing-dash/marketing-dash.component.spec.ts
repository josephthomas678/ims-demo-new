import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarketingDashComponent } from './marketing-dash.component';

describe('MarketingDashComponent', () => {
  let component: MarketingDashComponent;
  let fixture: ComponentFixture<MarketingDashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MarketingDashComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarketingDashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
