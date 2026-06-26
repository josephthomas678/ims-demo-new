import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustTopTilesComponent } from './cust-top-tiles.component';

describe('CustTopTilesComponent', () => {
  let component: CustTopTilesComponent;
  let fixture: ComponentFixture<CustTopTilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustTopTilesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustTopTilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
