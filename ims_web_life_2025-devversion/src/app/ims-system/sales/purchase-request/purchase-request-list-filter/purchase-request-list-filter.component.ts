import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-purchase-request-list-filter',
  templateUrl: './purchase-request-list-filter.component.html',
  styleUrls: ['./purchase-request-list-filter.component.css']
})

export class PurchaseRequestListFilterComponent {

  @Input() companyList: any = {};
  @Input() branchList: any = {};
  @Input() brandList: any = {};
  @Output() handleFilterSalesRequest = new EventEmitter<any>();
  purchaseCalendarform!: FormGroup;
  purchaseCalendar: FlatpickrOptions;
  defaultDate: string = '';
  showFilter = false;

  filteredListParams = {
    'companyId': '',
    'startDate': '',
    'endDate': '',
    'brandId': '',
    'statusId': '',
    'branchId': ''
  }

  purchaseRequestStatus = [
    { 'statusId': 0, 'statusName': 'PENDING' },
    { 'statusId': 1, 'statusName': 'APPROVED' },
    { 'statusId': 2, 'statusName': 'NEGLECTED' },
  ];

  constructor(
    public fb: FormBuilder,
    public service: PostAuthService
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.purchaseCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`
    this.purchaseCalendar = {
      defaultDate: `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredListParams['startDate'] = startDate;
      this.filteredListParams['endDate'] = endDate;
    } else if (startDate && !endDate) {
      this.filteredListParams['startDate'] = startDate;
      this.filteredListParams['endDate'] = startDate;
    }
  }

  getAllPurchaseRequestList() {
    this.handleFilterSalesRequest.emit(this.filteredListParams);
    this.showFilter = false;
  }

  reset_search(reset = false) {
    this.filteredListParams = {
      'companyId': '',
      'startDate': '',
      'endDate': '',
      'brandId': '',
      'statusId': '',
      'branchId': ''
    }
    this.DateFilter(this.defaultDate, true)
    if (reset) this.getAllPurchaseRequestList();
  }

  onCompanyChange($event: any) {
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
      }
    });
  }
}