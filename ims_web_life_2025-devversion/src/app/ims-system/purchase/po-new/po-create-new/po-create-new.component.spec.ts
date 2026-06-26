import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoCreateNewComponent } from './po-create-new.component';

describe('PoCreateNewComponent', () => {
  let component: PoCreateNewComponent;
  let fixture: ComponentFixture<PoCreateNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoCreateNewComponent ]
    }).compileComponents();
    fixture = TestBed.createComponent(PoCreateNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
