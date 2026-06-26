import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchtransferRequestListComponent } from './branchtransfer-request-list.component';

describe('BranchtransferRequestListComponent', () => {
  let component: BranchtransferRequestListComponent;
  let fixture: ComponentFixture<BranchtransferRequestListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchtransferRequestListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchtransferRequestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
