import { Component, Input, NgModule, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-sales-order-return-list-filter',
  templateUrl: './sales-order-return-list-filter.component.html',
  styleUrls: ['./sales-order-return-list-filter.component.css']
})
export class SalesOrderReturnListFilterComponent {

  @Input() companyList: any = {};
  @Input() salesmanList: any = {};
  @Input() branchList: any = [];
  @Input() customerList: any[] = [];
  @Input() userRoleLevel: any;
  @Output() handleFilterSalesReturnRequest = new EventEmitter<any>();
  showFilter = false;
  defaultDate: any = ''
  salesorderCalendarform!: FormGroup;
  salesorderCalendar: FlatpickrOptions;
  searchLoad: boolean = false;
  selectedBranchId: string = '0';
  selectedCompanyId: string = '0';

  filteredSalesReturnParams = {
    'companyId': '',
    'branchId': '',
    'salesorderReturnStatus': '',
    'createdBy': '',
    'customerId': null,
    'salesReturnNumber': '',
    'salesInvoiceNumber': '',
    'salesReturnStartDate': '',
    'salesReturnEndDate': '',
    'page': 1,
    'size': 20
  }

  salesorderReturnStatusParams = [
    { 'salesorderStatusID': 1, 'salesorderStatus': 'Pending Approval' },
    { 'salesorderStatusID': 2, 'salesorderStatus': 'Partially Returned' },
    { 'salesorderStatusID': 3, 'salesorderStatus': 'Fully Returned' },
    { 'salesorderStatusID': 4, 'salesorderStatus': 'Rejected' },
    { 'salesorderStatusID': 5, 'salesorderStatus': 'Under Review Again' },
  ];

  constructor(
    public storeData: Store<any>,
    public router: Router,
    private service: PostAuthService,
    public fb: FormBuilder,
    private appService: AppService,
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
    this.salesorderCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.salesorderCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredSalesReturnParams.companyId = this.selectedCompanyId;
      this.filteredSalesReturnParams.branchId = this.selectedBranchId;
    }
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredSalesReturnParams['salesReturnStartDate'] = startDate;
      this.filteredSalesReturnParams['salesReturnEndDate'] = endDate;
    } else if (startDate) {
      this.filteredSalesReturnParams['salesReturnStartDate'] = startDate;
      this.filteredSalesReturnParams['salesReturnEndDate'] = startDate;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['companyList'] && this.companyList?.length > 0 && this.userRoleLevel != 5) {
      this.filteredSalesReturnParams.companyId = this.companyList[0].companyId;
      this.onCompanyChange(this.filteredSalesReturnParams.companyId);
    }
  }

  // onCompanyChange(companyID: any) {
  //   this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  // }

  onCompanyChange($event: any) {
    if ($event) {
      this.branchList = [];
      this.filteredSalesReturnParams.branchId = '';
      this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
        if (rData.status === 'Success' && rData.data?.length > 0) {
          this.branchList = [
            { branchId: 0, branchName: 'All Branches' },
            ...rData.data
          ];
          if (this.userRoleLevel === 5) {
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filteredSalesReturnParams.branchId = this.selectedBranchId;
          } else {
            this.selectedBranchId = this.branchList[0].branchId;
            this.filteredSalesReturnParams.branchId = this.selectedBranchId;
          }
        } else {
          this.appService.createToast('No Branch is created for the selected company', 'warning');
          this.branchList = [];
          this.filteredSalesReturnParams.branchId = '';
        }
      });
      this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
        if (rData.status === "Success") {
          this.customerList = rData.data
            .filter((customer: any) => customer.customerStatusFlag === false)
            .map((customer: any) => {
              const customerName =
                customer.customerType === 1
                  ? customer.customerCompanyName.toUpperCase()
                  : customer.customerContactName.toUpperCase();
              return {
                ...customer,
                customerId: customer.customerId,
                customerName: `${customerName}`,
              };
            });
        }
      });
    } else {
      this.branchList = [];
      this.filteredSalesReturnParams.branchId = '';
    }
  }

  onBranchChange($event: any) {
    this.filteredSalesReturnParams.branchId = $event;
  }

  // getDatasForPurchase($event: any) {
  //   this.service.getDatasForPurchase({ "companyId": $event }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  // }

  getAllSalesReturnList() {
    this.searchLoad = true;
    this.handleFilterSalesReturnRequest.emit(this.filteredSalesReturnParams);
    this.showFilter = false;
  }

  reset_search(reset = false) {
    this.filteredSalesReturnParams = {
      'companyId': atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))),
      'branchId': atob(atob(atob(localStorage.getItem('selectedBranchId') || ''))),
      'salesorderReturnStatus': '',
      'createdBy': '',
      'customerId': null,
      'salesReturnNumber': '',
      'salesInvoiceNumber': '',
      'salesReturnStartDate': '',
      'salesReturnEndDate': '',
      'page': 1,
      'size': 20
    }
    this.DateFilter(this.defaultDate, true)
    if (reset) this.getAllSalesReturnList();
  }
}