import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cost-sheet-list-filter',
  templateUrl: './cost-sheet-list-filter.component.html',
  styleUrls: ['./cost-sheet-list-filter.component.css']
})
export class CostSheetListFilterComponent {

  @Input() companyList: any = {};
  @Input() userRoleLevel: any = {};
  @Output() handleFilterCostSheet = new EventEmitter<any>();
  costsheetCalendarform!: FormGroup;
  costsheetCalendar: FlatpickrOptions;
  branchList: any;
  defaultDate: string = '';
  showFilter: boolean = false;
  selectedBranchId: string = '0';
  selectedCompanyId: string = '0';

  costsheetStatusParams = [
    { 'costsheetStatusID': 0, 'costsheetStatus': 'Draft' },
    { 'costsheetStatusID': 1, 'costsheetStatus': 'Waiting For Admin Approval' },
    { 'costsheetStatusID': 2, 'costsheetStatus': 'Finalized' },
    { 'costsheetStatusID': 3, 'costsheetStatus': 'Rejected' },
    { 'costsheetStatusID': 4, 'costsheetStatus': 'Re-Reviewing' },
    { 'costsheetStatusID': 5, 'costsheetStatus': 'Settled' },
    { 'costsheetStatusID': 6, 'costsheetStatus': 'Partially Settled' },
  ];

  filteredcostsheetListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetStatus': '',
    'costsheetTransactionType': '',
    'searchItemcostsheetList': '',
    'costsheetStartDate': '',
    'costsheetEndDate': '',
    'costsheetNumber': '',
    'purchaseorderNumber': '',
    'costsheetInvoiceNumber': '',
    'page': 1,
    'size': 20
  }

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private appService: AppService
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.costsheetCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.costsheetCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(this.defaultDate, true);
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredcostsheetListParams.companyId = this.selectedCompanyId;
      this.filteredcostsheetListParams.branchId = this.selectedBranchId;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['companyList'] && this.companyList?.length > 0 && this.userRoleLevel != 5) {
      this.filteredcostsheetListParams.companyId = this.companyList[0].companyId;
      this.onCompanyChange(this.filteredcostsheetListParams.companyId);
    }
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredcostsheetListParams['costsheetStartDate'] = startDate;
      this.filteredcostsheetListParams['costsheetEndDate'] = endDate;
    } else if (startDate) {
      this.filteredcostsheetListParams['costsheetStartDate'] = startDate;
      this.filteredcostsheetListParams['costsheetEndDate'] = startDate;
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
    this.filteredcostsheetListParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredcostsheetListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredcostsheetListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredcostsheetListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  getAllCostSheetList() {
    this.handleFilterCostSheet.emit(this.filteredcostsheetListParams);
  }

  reset_search(reset = false) {
    this.filteredcostsheetListParams = {
      'companyId': '',
      'branchId': '',
      'costsheetStatus': '',
      'costsheetTransactionType': '',
      'searchItemcostsheetList': '',
      'costsheetStartDate': '',
      'costsheetEndDate': '',
      'costsheetNumber': '',
      'purchaseorderNumber': '',
      'costsheetInvoiceNumber': '',
      'page': 1,
      'size': 20
    }
    this.DateFilter(this.defaultDate, true);
    this.getAllCostSheetList();
  }
}