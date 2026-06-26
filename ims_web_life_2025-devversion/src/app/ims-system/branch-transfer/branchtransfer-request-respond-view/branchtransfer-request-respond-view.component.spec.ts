import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchtransferRequestRespondViewComponent } from './branchtransfer-request-respond-view.component';

describe('BranchtransferRequestRespondViewComponent', () => {
  let component: BranchtransferRequestRespondViewComponent;
  let fixture: ComponentFixture<BranchtransferRequestRespondViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchtransferRequestRespondViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchtransferRequestRespondViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
