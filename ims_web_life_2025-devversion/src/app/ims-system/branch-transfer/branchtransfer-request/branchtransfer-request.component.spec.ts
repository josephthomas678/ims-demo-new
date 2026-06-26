import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchtransferRequestComponent } from './branchtransfer-request.component';

describe('BranchtransferRequestComponent', () => {
  let component: BranchtransferRequestComponent;
  let fixture: ComponentFixture<BranchtransferRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchtransferRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchtransferRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
