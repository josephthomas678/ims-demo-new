import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PreAuthService {

  reqHeader = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) { }

  staff_login(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user-auth/userLogin', data, { headers: this.reqHeader });
  }

  customer_login(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'api/customer/customerLogin', data, { headers: this.reqHeader });
  }

  user_verify(data: any): Observable<any> {
    return this.http.post(environment.base_url + 'user-auth/userOTPverification', data, { headers: this.reqHeader });
  }

}
