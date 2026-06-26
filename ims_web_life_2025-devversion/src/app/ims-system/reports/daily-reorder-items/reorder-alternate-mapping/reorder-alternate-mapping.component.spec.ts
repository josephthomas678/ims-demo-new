import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReorderAlternateMappingComponent } from './reorder-alternate-mapping.component';

describe('ReorderAlternateMappingComponent', () => {
  let component: ReorderAlternateMappingComponent;
  let fixture: ComponentFixture<ReorderAlternateMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReorderAlternateMappingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReorderAlternateMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
