import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerPortalService {



    reqHeader: HttpHeaders;
    fileHeader: HttpHeaders;
  
    constructor(private http: HttpClient) {
      const usToken = localStorage.getItem("userToken");
      const decodedToken = usToken ? atob(atob(atob(usToken))) : "";
  
      this.reqHeader = new HttpHeaders({
        "Content-Type": "application/json",
        Authorization: decodedToken ? "Bearer " + decodedToken : "",
      });
  
      this.fileHeader = new HttpHeaders({
        Authorization: decodedToken ? "Bearer " + decodedToken : "",
      });
    }

  getAllSalesOrderInvoicedListBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getAllSalesOrderInvoicedListBycustomerId', data, { headers: this.fileHeader });
  }  
    getAllreturnInvoiceListBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getAllreturnInvoiceListBycustomerId', data, { headers: this.fileHeader });
  } 
  getCustomerStatement(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getCustomerStatementListBycustomerId', data, { headers: this.fileHeader });
  }
  getDashboardSalesDataBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getDashboardSalesDataBycustomerId', data, { headers: this.fileHeader });
  } 

    getAllSalesDetailsById(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getSalesOrderDetailsById', data, { headers: this.fileHeader });
  } 

  getCustomerDashboardSalesAnalysis(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getDashboardSalesAnalysisBycustomerId', data, { headers: this.fileHeader });
  } 

    getPortalDetailsBycustomerId(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getPortalDetailsBycustomerId', data, { headers: this.fileHeader });
  } 
    getSalesOrderReturnDetailsById(data: any): Observable<any> {
    return this.http.post(environment.customer_url + 'customer/portal/getSalesOrderReturnDetailsById', data, { headers: this.fileHeader });
  } 
}
