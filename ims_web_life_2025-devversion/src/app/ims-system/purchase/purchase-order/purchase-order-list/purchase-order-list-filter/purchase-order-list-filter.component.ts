import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-purchase-order-list-filter',
  templateUrl: './purchase-order-list-filter.component.html',
  styleUrls: ['./purchase-order-list-filter.component.css']
})
export class PurchaseOrderListFilterComponent {

  @Input() companyList: any = {};
  @Input() userRoleLevel: any = {};
  @Input() userList: any = {};
  @Output() handleFilterPurchaseOrder = new EventEmitter<any>();
  purchaseCalendarform!: FormGroup;
  purchaseCalendar: FlatpickrOptions;
  branchList: any;
  defaultDate: string = '';
  showFilter: boolean = false;
  selectedBranchId: string = '0';
  selectedCompanyId: string = '0';

  filteredpurchaseListParams = {
    'companyId': '',
    'branchId': '',
    'purchaseorderStatus': '',
    'purchaseorderTransactionType': '',
    'searchItemPurchaseList': '',
    'purchaseorderStartDate': '',
    'purchaseorderEndDate': '',
    'purchaseorderNumber': '',
    'createdBy': '',
    'page': 1,
    'size': 20
  }

  purchaseorderStatusParams = [
    { 'purchaseorderStatusID': 0, 'purchaseorderStatus': 'Draft' },
    { 'purchaseorderStatusID': 1, 'purchaseorderStatus': 'Pending Approval' },
    { 'purchaseorderStatusID': 2, 'purchaseorderStatus': 'Approved' },
    { 'purchaseorderStatusID': 3, 'purchaseorderStatus': 'Rejected' },
    { 'purchaseorderStatusID': 4, 'purchaseorderStatus': 'Confirmed' },
    { 'purchaseorderStatusID': 5, 'purchaseorderStatus': 'Converted To Cost Sheet' },
    { 'purchaseorderStatusID': 6, 'purchaseorderStatus': 'Completed' },
    { 'purchaseorderStatusID': 7, 'purchaseorderStatus': 'Re-reviewing' },
    { 'purchaseorderStatusID': 8, 'purchaseorderStatus': 'Created' },
  ];

  constructor(
    private service: PostAuthService,
    public fb: FormBuilder,
    private appService: AppService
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
    this.purchaseCalendar = {
      defaultDate: `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true); if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredpurchaseListParams.companyId = this.selectedCompanyId;
      this.filteredpurchaseListParams.branchId = this.selectedBranchId;
    }
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredpurchaseListParams['purchaseorderStartDate'] = startDate;
      this.filteredpurchaseListParams['purchaseorderEndDate'] = endDate;
    } else if (startDate) {
      this.filteredpurchaseListParams['purchaseorderStartDate'] = startDate;
      this.filteredpurchaseListParams['purchaseorderEndDate'] = startDate;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['companyList'] && this.companyList?.length > 0 && this.userRoleLevel != 5) {
      this.filteredpurchaseListParams.companyId = this.companyList[0].companyId;
      this.onCompanyChange(this.filteredpurchaseListParams.companyId);
    }
  }

  // onCompanyChange(companyID: any) {
  //   this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  // }

  onCompanyChange(companyID: any) {
    this.filteredpurchaseListParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredpurchaseListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredpurchaseListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredpurchaseListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  onBranchChange($event: any) {
    this.filteredpurchaseListParams.branchId = $event;
  }

  getAllPurchaseList() {
    this.handleFilterPurchaseOrder.emit(this.filteredpurchaseListParams);
    this.showFilter = false;
  }

  reset_search(reset = false) {
    this.filteredpurchaseListParams = {
      'companyId': '',
      'branchId': '',
      'purchaseorderStatus': '',
      'purchaseorderTransactionType': '',
      'searchItemPurchaseList': '',
      'purchaseorderStartDate': '',
      'purchaseorderEndDate': '',
      'purchaseorderNumber': '',
      'createdBy': '',
      'page': 1,
      'size': 20
    }
    this.DateFilter(this.defaultDate, true);
    this.getAllPurchaseList()
  }
}