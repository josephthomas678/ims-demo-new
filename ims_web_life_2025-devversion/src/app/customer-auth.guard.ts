import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtService } from './service/jwt.service';
import { AppService } from './service/app.service';

export const CustomerAuthGuard: CanActivateFn = (route, state) => {
  const jwtService = inject(JwtService);
  const appService = inject(AppService);
  const router = inject(Router);
  const encodedToken = localStorage.getItem('userToken');

  if (!encodedToken) {
    appService.createToast('Please log in to continue', 'warning');
    router.navigate(['/pre-auth/customer-portal']);
    return false;
  }

  let token = '';
  try {
    token = atob(atob(atob(encodedToken)));
  } catch {
    appService.createToast('Invalid session. Please log in again.', 'warning');
    localStorage.clear();
    router.navigate(['/pre-auth/customer-portal']);
    return false;
  }

  const isExpired = jwtService.isTokenExpired(token);

  if (isExpired) {
    appService.createToast('Session expired, please log in again', 'warning');
    localStorage.clear();
    router.navigate(['/pre-auth/customer-portal']);
    return false;
  }

  return true;
};
