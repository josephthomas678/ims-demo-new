import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cost-sheet-list',
  templateUrl: './cost-sheet-list.component.html',
  styleUrls: ['./cost-sheet-list.component.css']
})
export class CostSheetListComponent implements OnInit {

  costsheetList: any[] = [];
  filteredcostsheetList: any[] = [];
  supplierList: any[] = [];
  costsheetCalendarform!: FormGroup;
  costsheetCalendar: FlatpickrOptions;
  itemsLoad: boolean = true;
  defaultDate: any;
  companyList: any;
  branchList: any;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  pricestandardData: any;
  totalRows: number = 0;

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
    'supplierId': '',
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

  cols: any[] = [
    { field: 'costSheetNumber', title: 'CS No#' },
    { field: 'BillNumber', title: 'Bill No' },
    { field: 'invoiceNumber', title: 'Vendor Inv No' },
    { field: 'supplierDisplayName', title: 'Vendor' },
    { field: 'costSheetDate', title: 'Vendor Inv Date' },
    { field: 'purchaseorderNumber', title: 'Po No' },
    { field: 'purchaseorderAmount', title: 'Amt', template: 'purchaseorderAmount' },
    { field: 'purchaseorderVat', title: 'Vat', template: 'purchaseorderVat' },
    { field: 'purchaseorderNetAmount', title: 'Net Amt', template: 'purchaseorderNetAmount' },
    { field: 'costsheetCreatedOn', title: 'Created On' },
    { field: 'costsheetStatus', title: 'Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'purchaseorderTransactionType', title: 'Credit Type', template: 'purchaseorderTransactionType', headerClass: 'justify-start' },
  ];

  constructor(
    private router: Router,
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
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredcostsheetListParams.companyId = this.selectedCompanyId.toString();
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getDatasForPurchase(-1);
      this.getAllCompanyList();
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
    const canEdit = this.hasPermission(31, 'featureEditFlag');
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

  parseFormattedPrice(value: any, format: string): number {
    switch (format) {
      case 'UAE':
        return parseFloat(value.replace(/,/g, ''));
      case 'IND':
        return parseFloat(value.replace(/,/g, ''));
      default:
        return parseFloat(value);
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  changeServer(data: any) {
    this.filteredcostsheetListParams.page = data.current_page;
    this.filteredcostsheetListParams.size = data.pagesize;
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

  onSupplierChange($event: any) {
    this.filteredcostsheetListParams.supplierId = $event;
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.onCompanyChange(this.filteredcostsheetListParams.companyId)
      }
    });
  }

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
          this.getAllCostSheetList();
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.getAllCostSheetList();
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredcostsheetListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  onBranchChange($event: any) {
    this.filteredcostsheetListParams.branchId = $event;
  }

  getAllCostSheetList() {
    this.itemsLoad = true;
    this.filteredcostsheetList = [];
    this.service.getAllCostSheetListByFilter(this.filteredcostsheetListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.filteredcostsheetList = this.costsheetList = rData.data.content.map((costsheet: any) => {
          const costSheetNetAmt = Number(costsheet.costsheetTotal) + Number(costsheet.costsheetVAT) - Number(costsheet.costsheetDiscount) - Number(costsheet.costsheetPurchaseOrder.purchaseorderRoundoff)
          return {
            ...costsheet,
            BillNumber: costsheet.costsheetInvoiceNumber ? this.toUpperCase(costsheet.costsheetInvoiceNumber) : "-",
            costsheetId: costsheet.costsheetId,
            supplierBranch: costsheet.costsheetBranch.branchName,
            supplierCompany: costsheet.costsheetBranch.branchCompany.companyName,
            supplierDisplayName: this.toCamelCase(costsheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName),
            invoiceNumber: costsheet.costsheetSupplierInvoiceNumber ? this.toUpperCase(costsheet.costsheetSupplierInvoiceNumber) : '',
            purchaseorderAmount: (costsheet.costsheetTotal).toFixed(2),
            purchaseorderVat: costsheet.costsheetVAT != null ? (costsheet.costsheetVAT).toFixed(2) : "0.00",
            purchaseorderNetAmount: (costSheetNetAmt).toFixed(2),
            costSheetDate: this.formatDate(costsheet.costsheetSupplierInvoiceDate),
            purchaseorderNumber: costsheet.costsheetPurchaseOrder.purchaseorderNumber,
            costSheetNumber: this.toUpperCase(costsheet.costsheetNumber),
            costsheetStatus: costsheet.costsheetStatus,
            purchaseorderTransactionType: costsheet.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true,
            costsheetCreatedOn: this.formatDate(costsheet.costsheetCreatedOn),
          };
        });
        this.itemsLoad = false;
      }
    });
  }

  navigateToCostSheet(value: any) {
    this.router.navigate(['/access-module/purchase/cost-sheet-list/cost-sheet-edit'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToCostSheetCreate() {
    this.router.navigate(['/access-module/purchase/cost-sheet-list/cost-sheet-create']);
  }

  reset_search(reset = false) {
    this.filteredcostsheetList = this.costsheetList
    if (reset) {
      this.filteredcostsheetListParams = {
        'companyId': '',
        'branchId': '',
        'supplierId': '',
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
      const today = new Date();
      const sevenDaysEarlier = new Date();
      sevenDaysEarlier.setDate(today.getDate() - 7);
      const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
      this.costsheetCalendar = {
        defaultDate: this.defaultDate,
        dateFormat: 'Y-m-d',
        mode: 'range',
        position: 'auto left',
      };
      this.DateFilter(this.defaultDate, true);
    }
  }

  DateFilter(event: any, type: any) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredcostsheetListParams['costsheetStartDate'] = startDate;
      this.filteredcostsheetListParams['costsheetEndDate'] = endDate;
    } else if (startDate) {
      this.filteredcostsheetListParams['costsheetStartDate'] = startDate;
      this.filteredcostsheetListParams['costsheetEndDate'] = startDate;
      this.defaultDate = `${this.formatDate(startDate)} to ${this.formatDate(startDate)}`;
      this.costsheetCalendar = {
        defaultDate: this.defaultDate,
        dateFormat: 'Y-m-d',
        mode: 'range',
        position: 'auto left',
      };
    }
    !type ? this.getAllCostSheetList() : "";
  }

  handleFilterCostSheet(eventData: any): void {
    if (eventData) {
      this.filteredcostsheetListParams = {
        'companyId': eventData.companyId ? eventData.companyId : this.filteredcostsheetListParams['companyId'],
        'branchId': eventData.branchId,
        'supplierId': eventData.supplierId,
        'costsheetStatus': eventData.costsheetStatus,
        'costsheetTransactionType': eventData.costsheetTransactionType,
        'searchItemcostsheetList': eventData.searchItemcostsheetList,
        'costsheetStartDate': eventData.costsheetStartDate,
        'costsheetEndDate': eventData.costsheetEndDate,
        'purchaseorderNumber': eventData.purchaseorderNumber,
        'costsheetNumber': eventData.costsheetNumber,
        'costsheetInvoiceNumber': eventData.costsheetInvoiceNumber,
        'page': 1,
        'size': 20
      }
      this.getAllCostSheetList()
    }
  }
}