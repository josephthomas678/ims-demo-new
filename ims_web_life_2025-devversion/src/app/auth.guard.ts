import { Injectable, inject } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { JwtService } from './service/jwt.service';
import { AppService } from './service/app.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard {
  constructor(private jwtService: JwtService, private router: Router,private appService: AppService) { }

  canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.jwtService.isTokenExpired() ? (
      this.appService.createToast("Session expired please login again","warning"),
      localStorage.clear(),
      this.router.navigate(['/login']),
      false
    ) : true;
  }
}
