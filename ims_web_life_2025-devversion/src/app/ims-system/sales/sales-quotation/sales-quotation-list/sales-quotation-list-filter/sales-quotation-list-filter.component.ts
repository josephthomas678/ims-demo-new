import { Component, Input, NgModule, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-sales-quotation-list-filter',
  templateUrl: './sales-quotation-list-filter.component.html',
  styleUrls: ['./sales-quotation-list-filter.component.css']
})
export class SalesQuotationListFilterComponent {

  @Input() companyList: any = {};
  @Input() userRoleLevel: any;
  @Input() salesmanList: any = {};
  @Output() handleFilterSalesRequest = new EventEmitter<any>();
  store: any;
  showFilter = false;
  branchList: any;
  defaultDate: any = ''
  salesorderCalendarform!: FormGroup;
  salesorderCalendar: FlatpickrOptions;
  searchLoad: boolean = false;
  selectedBranchId: string = '0';
  selectedCompanyId: string = '0';

  filterParams = {
    'companyId': '',
    'branchId': '',
    'status': '',
    'startDate': '',
    'endDate': '',
    'customerName': '',
    'orderNumber': '',
    'createdby': '',
    'page': 1,
    'size': 20
  }

  salesorderStatusParams = [
    { 'salesorderStatusID': 0, 'salesorderStatus': 'DRAFT' },
    { 'salesorderStatusID': 1, 'salesorderStatus': 'FINALIZED' },
  ];

  constructor(
    public storeData: Store<any>,
    public router: Router,
    private service: PostAuthService,
    public fb: FormBuilder,
    private appService: AppService) {
    this.initStore();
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
      this.filterParams.companyId = this.selectedCompanyId;
      this.filterParams.branchId = this.selectedBranchId;
    }
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filterParams['startDate'] = startDate;
      this.filterParams['endDate'] = endDate;
    } else if (startDate) {
      this.filterParams['startDate'] = startDate;
      this.filterParams['endDate'] = startDate;
    }
  }

  // onCompanyChange(companyID: any) {
  //   this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  // }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['companyList'] && this.companyList?.length > 0 && this.userRoleLevel != 5) {
      this.filterParams.companyId = this.companyList[0].companyId;
      this.onCompanyChange(this.filterParams.companyId);
    }
  }

  onCompanyChange(companyID: any) {
    this.filterParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filterParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filterParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filterParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  async initStore() {
    this.storeData
      .select((d) => d.index)
      .subscribe((d) => {
        this.store = d;
      });
  }

  getAllSalesList() {
    this.searchLoad = true;
    this.handleFilterSalesRequest.emit(this.filterParams);
    this.showFilter = false;
  }

  reset_search(reset = false) {
    this.filterParams = {
      'companyId': '',
      'branchId': '',
      'status': '',
      'startDate': '',
      'endDate': '',
      'customerName': '',
      'orderNumber': '',
      'createdby': '',
      'page': 1,
      'size': 20
    }
    this.DateFilter(this.defaultDate, true)
    if (reset) this.getAllSalesList();
  }
}