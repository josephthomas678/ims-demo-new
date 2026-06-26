import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchtransferCardComponent } from './branchtransfer-card.component';

describe('BranchtransferCardComponent', () => {
  let component: BranchtransferCardComponent;
  let fixture: ComponentFixture<BranchtransferCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchtransferCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchtransferCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
