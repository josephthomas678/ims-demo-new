import { TestBed } from '@angular/core/testing';

import { PostAuthService } from './post-auth.service';

describe('PostAuthService', () => {
  let service: PostAuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PostAuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
