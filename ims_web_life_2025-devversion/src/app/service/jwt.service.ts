import { Injectable } from '@angular/core';
import { jwtDecode } from "jwt-decode";

@Injectable({
  providedIn: 'root'
})
export class JwtService {

  constructor() { }

  getToken(): string | null {
    return atob(atob(atob(localStorage.getItem('userToken')|| "")));
  }

  isTokenExpired(token?: string | null): boolean {
    if (!token) token = this.getToken();
    if (!token) return true;
    const decoded = jwtDecode(token);
    const expiry = decoded.exp ? decoded.exp * 1000 : 0; // Convert to milliseconds
    return Date.now() > expiry;
  }
}
