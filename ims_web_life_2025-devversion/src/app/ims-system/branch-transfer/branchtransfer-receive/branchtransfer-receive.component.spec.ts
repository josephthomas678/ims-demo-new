import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchtransferReceiveComponent } from './branchtransfer-receive.component';

describe('BranchtransferReceiveComponent', () => {
  let component: BranchtransferReceiveComponent;
  let fixture: ComponentFixture<BranchtransferReceiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchtransferReceiveComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchtransferReceiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
