import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cost-sheet-return-list-filter',
  templateUrl: './cost-sheet-return-list-filter.component.html',
  styleUrls: ['./cost-sheet-return-list-filter.component.css']
})

export class CostSheetReturnListFilterComponent {

  @Input() companyList: any = {};
  @Input() userRoleLevel: any = {};
  @Output() handleFilterCostSheetReturn = new EventEmitter<any>();
  showFilter: boolean = false;
  branchList: any = [];
  defaultDate: string = ''
  costsheetreturnCalendarform!: FormGroup;
  costsheetreturnCalendar: FlatpickrOptions;
  selectedBranchId: string = '0';
  selectedCompanyId: string = '0';

  filteredcostsheetreturnListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetreturnStartDate': '',
    'costsheetreturnEndDate': '',
    'costSheetReturnInvoiceNumber': '',
    'vendorName': '',
    'page': 1,
    'size': 20
  }

  constructor(
    private service: PostAuthService,
    public fb: FormBuilder,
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
    this.costsheetreturnCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`
    this.costsheetreturnCalendar = {
      defaultDate: `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredcostsheetreturnListParams.companyId = this.selectedCompanyId;
      this.filteredcostsheetreturnListParams.branchId = this.selectedBranchId;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['companyList'] && this.companyList?.length > 0 && this.userRoleLevel != 5) {
      this.filteredcostsheetreturnListParams.companyId = this.companyList[0].companyId;
      this.onCompanyChange(this.filteredcostsheetreturnListParams.companyId);
    }
  }

  onCompanyChange(companyID: any) {
    this.filteredcostsheetreturnListParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredcostsheetreturnListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredcostsheetreturnListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredcostsheetreturnListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  // onCompanyChange(companyID: any) {
  //   this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  // }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredcostsheetreturnListParams['costsheetreturnStartDate'] = startDate;
      this.filteredcostsheetreturnListParams['costsheetreturnEndDate'] = endDate;
    } else if (startDate) {
      this.filteredcostsheetreturnListParams['costsheetreturnStartDate'] = startDate;
      this.filteredcostsheetreturnListParams['costsheetreturnEndDate'] = startDate;
    }
  }

  getAllCostSheetList() {
    this.handleFilterCostSheetReturn.emit(this.filteredcostsheetreturnListParams);
  }

  reset_search(reset = false) {
    this.filteredcostsheetreturnListParams = {
      'companyId': '',
      'branchId': '',
      'costsheetreturnStartDate': '',
      'costsheetreturnEndDate': '',
      'costSheetReturnInvoiceNumber': '',
      'vendorName': '',
      'page': 1,
      'size': 20
    }
    this.DateFilter(this.defaultDate, true);
    this.getAllCostSheetList();
  }
}