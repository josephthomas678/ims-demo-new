import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cost-sheet-return-list',
  templateUrl: './cost-sheet-return-list.component.html',
  styleUrls: ['./cost-sheet-return-list.component.css']
})
export class CostSheetReturnListComponent {

  costsheetreturnCalendarform!: FormGroup;
  costsheetreturnCalendar: FlatpickrOptions;
  costsheetReturnList: any[] = [];
  filteredcostsheetReturnList: any[] = [];
  companyList: any[] = [];
  branchList: any[] = [];
  supplierList: any[] = [];
  companyId: any;
  branchId: any;
  pricestandardData: any;
  itemsLoad: boolean = true;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  totalRows: number = 0;

  filteredcostsheetreturnListParams = {
    'companyId': '',
    'branchId': '',
    'costsheetreturnStartDate': '',
    'costsheetreturnEndDate': '',
    'costSheetReturnInvoiceNumber': '',
    'costSheetReturnBillNo': '',
    'vendorName': '',
    'supplierId': '',
    'page': 1,
    'size': 20
  }

  cols: any[] = [
    { field: 'costsheetReturnNumber', title: 'Rtn Bill No#' },
    { field: 'costsheetNumber', title: 'Bill No#' },
    { field: 'supplierCompanyName', title: 'Vendor Name' },
    { field: 'purchaseorderNumber', title: 'PO Number' },
    { field: 'costsheetDate', title: 'Created Date' },
    { field: 'costsheetReturnDate', title: 'Rtn Date' },
    { field: 'costsheetReturnTotal', title: 'Rtn Total', template: 'costsheetReturnTotal' },
    { field: 'costsheetReturnStatus', title: 'Status', template: 'costsheetReturnStatus', headerClass: 'justify-end' },
  ];

  constructor(
    private router: Router,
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
      this.getDatasForPurchase(this.selectedCompanyId);
      this.getAllCostSheetList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredcostsheetreturnListParams.companyId = this.selectedCompanyId.toString();
      this.onCompanyChange(this.selectedCompanyId);
      this.getDatasForPurchase(this.selectedCompanyId);
      this.getAllCostSheetList();
    } else {
      this.getAllCostSheetList();
      this.getDatasForPurchase(-1);
    }
  }

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
    const canEdit = this.hasPermission(32, 'featureViewFlag');
    if (canEdit) {
      this.cols.push({
        field: 'action',
        title: 'Action',
        sort: false,
        headerClass: 'justify-center'
      });
    }
  }

  formatPrice(value: number, format: string, noCommas: boolean = false): string {
    const truncatedValue = Math.round(value * 100) / 100;
    if (noCommas) {
      return truncatedValue.toFixed(2);
    }
    switch (format) {
      case 'UAE':
        return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(truncatedValue);
      case 'IND':
        return this.formatIndianNumber(truncatedValue);
      default:
        return truncatedValue.toFixed(2);
    }
  }

  private formatIndianNumber(value: number): string {
    const parts = value.toString().split('.');
    let integerPart = parts[0];
    const decimalPart = parts[1] ? `.${parts[1]}` : '';
    const lastThree = integerPart.substring(integerPart.length - 3);
    const otherNumbers = integerPart.substring(0, integerPart.length - 3);
    const formattedNumber =
      otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
    return formattedNumber + decimalPart;
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      const date = new Date(endDate);
      date.setDate(date.getDate() + 1);
      const updatedEndDate = date.toISOString().split('T')[0];
      this.filteredcostsheetreturnListParams['costsheetreturnStartDate'] = startDate;
      this.filteredcostsheetreturnListParams['costsheetreturnEndDate'] = updatedEndDate;
    } else if (startDate) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      const updatedEndDate = date.toISOString().split('T')[0];
      this.filteredcostsheetreturnListParams['costsheetreturnStartDate'] = startDate;
      this.filteredcostsheetreturnListParams['costsheetreturnEndDate'] = updatedEndDate;
    }
  }

  changeServer(data: any) {
    this.filteredcostsheetreturnListParams.page = data.current_page;
    this.filteredcostsheetreturnListParams.size = data.pagesize;
    this.getAllCostSheetList();
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
        this.supplierList = rData.data.splrDetails;
      }
    });
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.onCompanyChange(this.filteredcostsheetreturnListParams.companyId)
      }
    });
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

  onBranchChange($event: any) {
    this.filteredcostsheetreturnListParams.branchId = $event;
  }

  onSupplierChange($event: any) {
    this.filteredcostsheetreturnListParams.supplierId = $event;
  }

  getAllCostSheetList() {
    this.itemsLoad = true
    this.filteredcostsheetReturnList = [];
    this.service.getAllCostSheetReturnList(this.filteredcostsheetreturnListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.filteredcostsheetReturnList = this.costsheetReturnList = rData.data.content.map((costsheet: any) => {
          return {
            ...costsheet,
            costsheetReturnId: costsheet.costsheetReturnId,
            costsheetReturnNumber: costsheet.costsheetReturnInvoiceNumber ? this.toUpperCase(costsheet.costsheetReturnInvoiceNumber) : "-",
            costsheetNumber: this.toUpperCase(costsheet.costsheetReturnCostSheet.costsheetInvoiceNumber),
            supplierCompanyName: this.toCamelCase(costsheet.costsheetReturnSupplier.supplierDisplayName),
            costsheetReturnDate: this.formatDate(costsheet.costsheetReturnDate),
            costsheetDate: this.formatDate(costsheet.costsheetReturnCreatedOn),
            costsheetReturnTotal: (parseFloat(costsheet.costsheetReturnTotal) + parseFloat(costsheet.costsheetReturnVAT)).toFixed(2),
            costsheetReturnStatus: costsheet.costsheetReturnStatus,
            purchaseorderNumber: this.toUpperCase(costsheet.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderNumber)
          };
        });
        this.itemsLoad = false;
      }
    });
  }

  navigateToCostSheetReturnCreate(value: any) {
    this.router.navigate(['/access-module/purchase/cost-sheet-return-list/cost-sheet-return-create'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToCostSheetReturn(value: any) {
    this.router.navigate(['/access-module/purchase/cost-sheet-return-list/cost-sheet-return-view'], { queryParams: { param: btoa(btoa(value)) } });
  }

  handleFilterCostSheetReturn(eventData: any): void {
    if (eventData) {
      this.filteredcostsheetreturnListParams = {
        'companyId': eventData.companyId ? eventData.companyId : this.filteredcostsheetreturnListParams.companyId,
        'branchId': eventData.branchId,
        'costsheetreturnStartDate': eventData.costsheetreturnStartDate,
        'costsheetreturnEndDate': eventData.costsheetreturnEndDate,
        'costSheetReturnInvoiceNumber': eventData.costSheetReturnInvoiceNumber,
        'costSheetReturnBillNo': eventData.costSheetReturnBillNo,
        'vendorName': eventData.vendorName,
        'supplierId': eventData.supplierId,
        'page': 1,
        'size': 20
      }
      this.getAllCostSheetList()
    }
  }
}