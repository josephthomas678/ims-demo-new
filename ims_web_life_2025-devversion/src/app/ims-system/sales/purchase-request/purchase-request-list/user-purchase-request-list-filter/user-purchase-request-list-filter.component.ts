import { Component, Input, Output,EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-user-purchase-request-list-filter',
  templateUrl: './user-purchase-request-list-filter.component.html',
  styleUrls: ['./user-purchase-request-list-filter.component.css']
})

export class UserPurchaseRequestListFilterComponent {
  @Input() companyList: any = {};
  @Input() brandDetails: any = {};
  @Input() branchList: any = {};
  @Output() handleFilterUserPurchaseRequest = new EventEmitter<any>();
  showFilter:boolean=false;
  defaultDate:string=''
  purchaseCalendarform!: FormGroup;
  purchaseCalendar: FlatpickrOptions;

  filteredListParams = {
    'companyId': '',
    'startDate': '',
    'endDate': '',
    'brandId': '',
    'statusId': '',
    'branchId':''
  }

  purchaseRequestStatus = [
    { 'statusId': 0, 'statusName': 'PENDING' },
    { 'statusId': 1, 'statusName': 'PURCHASED' },
    { 'statusId': 2, 'statusName': 'CANCELLED' },
  ];
  
  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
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
    this.defaultDate=`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.purchaseCalendar = {
      defaultDate: `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
  }

  onCompanyChange(companyID: any) {
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
      }
    });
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

  getAllCostSheetList(){
    this.handleFilterUserPurchaseRequest.emit(this.filteredListParams);
  }

  


  reset_search(reset = false) {
      this.filteredListParams = {
        'companyId': '',
        'startDate': '',
        'endDate': '',
        'brandId': '',
        'statusId': '',
        'branchId':''
      }
      this.DateFilter(this.defaultDate, true);
      this.getAllCostSheetList();
  }
}