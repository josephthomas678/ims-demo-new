import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesdraftCardComponent } from './salesdraft-card.component';

describe('SalesdraftCardComponent', () => {
  let component: SalesdraftCardComponent;
  let fixture: ComponentFixture<SalesdraftCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesdraftCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesdraftCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
