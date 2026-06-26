import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class SharedDataService {

  private formDataSource = new BehaviorSubject<any>(null);
  formData$ = this.formDataSource.asObservable();

  setFormData(data: any) {
    this.formDataSource.next(data);
  }

  getFormData() {
    return this.formDataSource.value;
  }
}
