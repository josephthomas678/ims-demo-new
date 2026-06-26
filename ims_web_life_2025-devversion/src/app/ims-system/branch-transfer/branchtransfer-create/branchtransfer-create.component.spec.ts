import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchtransferCreateComponent } from './branchtransfer-create.component';

describe('BranchtransferCreateComponent', () => {
  let component: BranchtransferCreateComponent;
  let fixture: ComponentFixture<BranchtransferCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchtransferCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchtransferCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
