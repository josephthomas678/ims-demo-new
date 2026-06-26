import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-purchase-summary',
  templateUrl: './purchase-summary.component.html',
  styleUrls: ['./purchase-summary.component.css']
})

export class PurchaseSummaryComponent implements OnInit {

  @ViewChild('costsheetDetailsModal') costsheetDetailsModal !: ModalComponent;
  @ViewChild('csEachDetailsModal') csEachDetailsModal !: ModalComponent;
  @ViewChild('csReturnDetailsModal') csReturnDetailsModal !: ModalComponent;
  POSummaryList: any[] = [];
  filteredPOSummaryList: any[] = [];
  expenseList: any[] = [];
  costsheetItems: any[] = [];
  search = '';
  POSummaryCalendarform!: FormGroup;
  POSummaryCalendar: FlatpickrOptions;
  itemsLoad: boolean = true;
  detailsLoad: boolean = true;
  defaultDate: any;
  filteredDetailsList: any = [];
  companyList: any;
  branchList: any;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  selectedCompanyName: any;
  selectedBranchName: any;
  costSheetDetails: any = {}
  taxDetails: any;
  isSalesInvoiceChecked: boolean = true;
  isReturnInvoiceChecked: boolean = false;
  isExcel: boolean = false;
  isPrint: boolean = false;
  isDetailed: boolean = false;
  POSummaryDetailedList: any[] = [];
  supplierName: any;
  userList: any[] = [];
userIsExport = 0;
  totalParams = {
    'TotalAmount': (0).toFixed(2),
    'NetAmount': (0).toFixed(2),
    'TotalVat': (0).toFixed(2),
    'TotalExpenses': (0).toFixed(2),
    'TotalDiscount': (0).toFixed(2)
  }

  detailtotalParams = {
    'TotalAmount': (0).toFixed(2),
    'NetAmount': (0).toFixed(2),
    'TotalVat': (0).toFixed(2),
    'TotalCash': Number(0).toFixed(2),
    'TotalExpenses': (0).toFixed(2),
  }

  detailitmestotalParams = {
    'TotalAmount': (0).toFixed(2),
    'NetAmount': (0).toFixed(2),
    'TotalVat': (0).toFixed(2),
    'TotalCash': Number(0).toFixed(2),
    'TotalExpenses': (0).toFixed(2),
    'TotalDiscount': (0).toFixed(2),
  }

  POSummaryStatusParams = [
    { 'POSummaryStatusID': 0, 'POSummaryStatus': 'Draft' },
    { 'POSummaryStatusID': 1, 'POSummaryStatus': 'Waiting For Admin Approval' },
    { 'POSummaryStatusID': 2, 'POSummaryStatus': 'Finalized' },
    { 'POSummaryStatusID': 3, 'POSummaryStatus': 'Rejected' },
    { 'POSummaryStatusID': 4, 'POSummaryStatus': 'Re-reviewing' },
    { 'POSummaryStatusID': 5, 'POSummaryStatus': 'Settled' },
    { 'POSummaryStatusID': 6, 'POSummaryStatus': 'Partially Settled' },
  ];

  cols = [
    { field: 'purchaseordersupplierDisplayName', title: 'Supplier' },
    { field: 'purchaseorderTransactionType', title: 'Transaction Type', template: 'purchaseorderTransactionType', headerClass: 'justify-start' },
    { field: 'purchaseorderTotalAmount', title: 'Total Amount', template: 'purchaseorderTotalAmount', headerClass: 'justify-start' },
    { field: 'purchaseorderDiscount', title: 'Discount', template: 'purchaseorderDiscount', headerClass: 'justify-start' },
    { field: 'purchaseorderNetAmount', title: 'NET Amount', template: 'purchaseorderNetAmount', headerClass: 'justify-start' },
    { field: 'purchaseorderVAT', title: 'VAT', template: 'purchaseorderVAT', headerClass: 'justify-start' },
    { field: 'purchaseorderAmount', title: 'Amount', template: 'purchaseorderAmount', headerClass: 'justify-start' },
    { field: 'purchaseorderExpenses', title: 'Expenses', template: 'purchaseorderExpenses', headerClass: 'justify-start' },
    { field: 'purchaseordeAction', title: 'Action', template: 'purchaseordeAction', headerClass: 'justify-start' },
  ];

  DetailsListcols = [
    { field: 'costsheetNumber', title: 'CS NO.' },
    { field: 'costsheetSupplierInvoiceNumber', title: 'Invoice NO.' },
    { field: 'costsheetSupplierInvoiceDate', title: 'Date' },
    { field: 'purchaseorderNumber', title: 'PO NO.' },
    { field: 'costsheetStatus', title: 'Status' },
    { field: 'purchaseorderTransactionType', title: 'Credit Type' },
    { field: 'costsheetTotal', title: 'Total', headerClass: 'justify-end' },
    { field: 'costsheetVAT', title: 'VAT', headerClass: 'justify-end' },
    { field: 'costsheetDiscount', title: 'Discount', headerClass: 'justify-end' },
    { field: 'costsheetExpenses', title: 'Expense', headerClass: 'justify-end' },
    { field: 'costsheetAction', title: 'Action', template: 'costsheetAction', headerClass: 'justify-start' },
  ];

  filteredPOSummaryListParams = {
    companyId: '',
    branchId: '',
    transactionType: 2,
    supplierName: '',
    POSummaryType: 1,
    posummaryStartDate: '',
    posummaryEndDate: '',
    CreatedBy: '',
    purchaseType: 1,
    purchaseorderRatedPurchase: 1,
  };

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
    this.POSummaryCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.POSummaryCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(this.defaultDate, true);
    this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredPOSummaryListParams.companyId = this.selectedCompanyId;
      this.filteredPOSummaryListParams.branchId = this.selectedBranchId;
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
      this.filteredPOSummaryListParams.companyId = this.selectedCompanyId.toString();
      this.onCompanyChange(this.selectedCompanyId);
      this.getAllCostSheetList();
    } else {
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

  ngOnInit() {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
    this.getDatasForPurchase();
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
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
      this.filteredPOSummaryListParams['posummaryStartDate'] = startDate;
      this.filteredPOSummaryListParams['posummaryEndDate'] = endDate;
    } else if (startDate) {
      this.filteredPOSummaryListParams['posummaryStartDate'] = startDate;
      this.filteredPOSummaryListParams['posummaryEndDate'] = startDate;
    }
  }

  getDatasForPurchase() {
    this.service.getDatasForPurchase({ "company_id": -1 }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.userList = rData.data.userList;
      }
    });
  }

  // getAllCompanyList() {
  //   this.service.getCompanyList().subscribe((rData: any) => {
  //     if (rData.status == 'Success') {
  //       this.companyList = rData.data;
  //       this.selectedCompanyId = rData.data[0].companyId;
  //       this.selectedCompanyName = rData.data[0].companyName;
  //       this.service.getBranchListByCompany({ "companyId": this.selectedCompanyId }).subscribe((rData) => {
  //         if (rData.status == "Success") {
  //           this.branchList = rData.data;
  //           this.selectedBranchName = rData.data[0].branchName;
  //         }
  //       });
  //       this.filteredPOSummaryListParams.companyId = this.selectedCompanyId;
  //       this.getAllCostSheetList();
  //     }
  //   });
  // }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.filteredPOSummaryListParams.companyId = rData.data[0].companyId;
        this.onCompanyChange(this.filteredPOSummaryListParams.companyId)
        this.getAllCostSheetList();
      }
    });
  }

  onCompanyChange(companyID: any) {
    const selectedCompany = this.companyList.find((company: { companyId: any; }) => company.companyId === companyID);
    if (selectedCompany) {
      this.selectedCompanyName = selectedCompany.companyName;
    }
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        this.selectedBranchName = rData.data[0].branchName;
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredPOSummaryListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredPOSummaryListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredPOSummaryListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  onBranchChange($event: any) {
    this.filteredPOSummaryListParams.branchId = $event;
  }

  getAllCostSheetList() {
    this.service.getCostSheetListSummaryListByFilter(this.filteredPOSummaryListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.filteredPOSummaryList = this.POSummaryList = [];
        this.taxDetails = rData.data.taxDetails;
        this.filteredPOSummaryList = this.POSummaryList = rData.data.costSheets && rData.data.costSheets.length > 0 ? (rData.data.costSheets.map((costsheet: any) => {
          let totalDiscount = costsheet.costsheetDiscount ? costsheet.costsheetDiscount : 0;
          let totalVAT = costsheet.costsheetVAT ? costsheet.costsheetVAT : 0;
          let totalAmount = costsheet.costsheetTotal ? costsheet.costsheetTotal : 0;
          let totalExpenses = costsheet.costsheetTotExpense ? costsheet.costsheetTotExpense : 0;
          let NetAmount: number = totalDiscount > 0
            ? Number((Number(totalAmount) - Number(totalDiscount)).toFixed(2))
            : Number(Number(totalAmount).toFixed(2));
          let purchaseorderTotalNet = (totalAmount + totalVAT - totalDiscount).toFixed(2)
          this.totalParams = {
            'TotalAmount': (Number(this.totalParams.TotalAmount) + Number(totalAmount)).toFixed(2),
            'NetAmount': (Number(this.totalParams.NetAmount) + Number(NetAmount)).toFixed(2),
            'TotalVat': (Number(this.totalParams.TotalVat) + Number(totalVAT)).toFixed(2),
            'TotalExpenses': (Number(this.totalParams.TotalExpenses) + Number(totalExpenses)).toFixed(2),
            'TotalDiscount': (Number(this.totalParams.TotalDiscount) + Number(totalDiscount)).toFixed(2),
          }
          return {
            ...costsheet,
            costsheetId: costsheet.costsheetId,
            costsheetNumber: costsheet.costsheetNumber ? costsheet.costsheetNumber : '-',
            costsheetReturnNumber: '-',
            costsheetInvoiceNumber: costsheet.costsheetInvoiceNumber ? costsheet.costsheetInvoiceNumber : '-',
            costsheetSupplierInvoiceNumber: costsheet.costsheetSupplierInvoiceNumber ? costsheet.costsheetSupplierInvoiceNumber : '-',
            costsheetSupplierInvoiceDate: costsheet.costsheetSupplierInvoiceDate ? (costsheet.costsheetSupplierInvoiceDate) : '-',
            purchaseordersupplierDisplayName: costsheet.costsheetPurchaseOrder.purchaseorderSupplier ? this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName) : '-',
            purchaseorderTransactionType: costsheet.costsheetPurchaseOrder ? (costsheet.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true) : '-',
            purchaseorderTotalAmount: (totalAmount).toFixed(2),
            purchaseorderDiscount: (totalDiscount).toFixed(2),
            purchaseorderVAT: (totalVAT).toFixed(2),
            purchaseorderNetAmount: (NetAmount).toFixed(2),
            purchaseorderTotalNet: purchaseorderTotalNet,
            purchaseorderExpenses: (totalExpenses).toFixed(2),
            costsheetMarginAmount: costsheet.costsheetMarginAmount ? (costsheet.costsheetMarginAmount).toFixed(2) : (0).toFixed(2),
            type: false
          };
        })) : [];
        if (rData.data.costSheetReturns && rData.data.costSheetReturns.length > 0) {
          rData.data.costSheetReturns.map((costsheet: any) => {
            let temp = {
              costsheetId: costsheet.costsheetReturnCostSheet.costsheetId,
              costsheetReturnId: costsheet.costsheetReturnId,
              costsheetReturnCostSheet: costsheet.costsheetReturnCostSheet,
              costsheetReturnApprovedDate: costsheet.costsheetReturnApprovedDate,
              csrcreatedBy: costsheet.csrcreatedBy,
              costsheetReturnSupplier: costsheet.costsheetReturnSupplier,
              costsheetNumber: costsheet.costsheetReturnCostSheet ? costsheet.costsheetReturnCostSheet.costsheetNumber : '-',
              costsheetReturnNumber: costsheet.costsheetReturnNumber ? costsheet.costsheetReturnNumber : '-',
              costsheetSupplierInvoiceNumber: costsheet.costsheetReturnInvoiceNumber ? costsheet.costsheetReturnInvoiceNumber : '-',
              costsheetSupplierInvoiceDate: costsheet.costsheetReturnDate ? (costsheet.costsheetReturnDate) : '-',
              costsheetInvoiceNumber: costsheet.costsheetReturnCostSheet.costsheetInvoiceNumber ? costsheet.costsheetReturnCostSheet.costsheetInvoiceNumber : '-',
              purchaseordersupplierDisplayName: costsheet.costsheetReturnSupplier ? this.capitalize(costsheet.costsheetReturnSupplier.supplierDisplayName) : '-',
              purchaseorderTransactionType: costsheet.costsheetReturnCostSheet.costsheetPurchaseOrder ? (costsheet.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true) : '-',
              purchaseorderTotalAmount: -(costsheet.costsheetReturnTotal ? (costsheet.costsheetReturnTotal).toFixed(2) : (0).toFixed(2)),
              purchaseorderDiscount: -(costsheet.costsheetReturnDiscount ? (costsheet.costsheetReturnDiscount).toFixed(2) : (0).toFixed(2)),
              purchaseorderVAT: -(costsheet.costsheetReturnVAT ? (costsheet.costsheetReturnVAT).toFixed(2) : (0).toFixed(2)),
              purchaseorderNetAmount: -(costsheet.costsheetReturnDiscount ? (costsheet.costsheetReturnTotal - costsheet.costsheetReturnDiscount).toFixed(2) : (costsheet.costsheetReturnTotal).toFixed(2)),
              purchaseorderTotalNet: -(costsheet.costsheetReturnTotal ? (costsheet.costsheetReturnTotal + costsheet.costsheetReturnVAT).toFixed(2) : (0).toFixed(2)),
              costsheetCreatedOn: costsheet.costsheetReturnCreatedOn,
              costsheetTotExpense: costsheet.costsheetTotExpense,
              costsheetReturnTotal: costsheet.costsheetReturnTotal,
              costsheetReturnVAT: costsheet.costsheetRVAT,
              costsheetApprovedDate: costsheet.costsheetReturnApprovedDate,
              type: true,
              cscreatedBy: costsheet.csrcreatedBy
            }
            this.totalParams['TotalAmount'] = (Number(this.totalParams['TotalAmount']) - costsheet.costsheetReturnTotal).toFixed(2);
            this.totalParams['TotalVat'] = (Number(this.totalParams['TotalVat']) - costsheet.costsheetReturnVAT).toFixed(2);
            this.totalParams['NetAmount'] = (Number(this.totalParams['NetAmount']) - (costsheet.costsheetReturnTotal)).toFixed(2);
            this.totalParams['TotalExpenses'] = (Number(this.totalParams['TotalExpenses']) + (costsheet.costsheetTotExpense)).toFixed(2);
            this.POSummaryList.push(temp);
          });
        }
        this.itemsLoad = false;
      }
    });
  }

  searchPOSummaryList(search = false) {
    if (search) {
      this.itemsLoad = true;
      this.isDetailed = false;
      this.totalParams = {
        'TotalAmount': (0).toFixed(2),
        'NetAmount': (0).toFixed(2),
        'TotalVat': (0).toFixed(2),
        'TotalExpenses': (0).toFixed(2),
        'TotalDiscount': (0).toFixed(2),
      }
      this.getAllCostSheetList()
    }
  }

  reset_search(reset = false) {
    this.filteredPOSummaryListParams = {
      companyId: '',
      branchId: '',
      transactionType: 2,
      supplierName: '',
      POSummaryType: 1,
      posummaryStartDate: '',
      posummaryEndDate: '',
      CreatedBy: '',
      purchaseType: 1,
      purchaseorderRatedPurchase: 1,
    }
    this.DateFilter(this.defaultDate);
  }

  navigateToPurchaseOrder(costSheet: any) {
    this.detailsLoad = true;
    this.costsheetDetailsModal.open();
    const params = {
      'companyId': '',
      'branchId': '',
      'costsheetStatus': '',
      'costsheetStartDate': this.filteredPOSummaryListParams['posummaryStartDate'],
      'costsheetEndDate': this.filteredPOSummaryListParams['posummaryEndDate'],
      'costsheetTransactionType': costSheet.purchaseorderTransactionType ? 1 : 0,
      'searchItemcostsheetList': costSheet.purchaseordersupplierDisplayName,
      'CreatedBy': '',
      'purchaseType': 1,
      'purchaseorderRatedPurchase': 1,
    }
    this.service.getCostSheetListSummaryListByFilter(params).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.filteredDetailsList = rData.data.map((costsheet: any) => {
          let totalDiscount = costsheet.costsheetDiscount ? costsheet.costsheetDiscount : 0;
          let totalVAT = costsheet.costsheetVAT ? costsheet.costsheetVAT : 0;
          let totalAmount = costsheet.costsheetTotal ? costsheet.costsheetTotal : 0;
          const costsheetId = costsheet.costsheetId;
          let NetAmount: number = (Number(totalAmount) - Number(totalDiscount));
          NetAmount = parseFloat(NetAmount.toFixed(2));
          let Amount: number = ((NetAmount) + Number(totalVAT));
          Amount = parseFloat(Amount.toFixed(2));
          this.detailtotalParams = {
            'TotalAmount': (Number(this.detailtotalParams.TotalAmount) + Number(totalAmount)).toFixed(2),
            'NetAmount': (Number(this.detailtotalParams.NetAmount) + Number(NetAmount)).toFixed(2),
            'TotalVat': (Number(this.detailtotalParams.TotalVat) + Number(totalVAT)).toFixed(2),
            'TotalCash': (Number(this.detailtotalParams.TotalCash) + Number(Amount)).toFixed(2),
            'TotalExpenses': (Number(this.detailtotalParams.TotalExpenses) + Number(costsheet.Expenses ? costsheet.Expenses : 0)).toFixed(2),
          }
          return {
            ...costsheet,
            costsheetId: costsheetId,
            costsheetNumber: this.capitalize(costsheet.costsheetNumber),
            purchaseorderTransactionType: costsheet.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true,
            purchaseorderNumber: this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderNumber),
            costsheetStatus: costsheet.costsheetStatus,
            costsheetSupplierInvoiceNumber: this.capitalize(costsheet.costsheetSupplierInvoiceNumber),
            costsheetSupplierInvoiceDate: this.formatDate(costsheet.costsheetSupplierInvoiceDate),
            costsheetTotal: (totalAmount).toFixed(2),
            costsheetDiscount: (totalDiscount).toFixed(2),
            costsheetVAT: (totalVAT).toFixed(2),
            costsheetNetAmount: (NetAmount).toFixed(2),
            costsheetAmount: (Amount.toFixed(2)),
            costsheetExpenses: costsheet.Expenses ? costsheet.Expenses : 0.00
          };
        });
        this.detailsLoad = false;
      }
    });
  }

  handleFilterPurchaseSummary(eventParams: any) {
    this.isSalesInvoiceChecked = eventParams.isSalesInvoiceChecked
    this.isReturnInvoiceChecked = eventParams.isReturnInvoiceChecked
    this.exportToTally()
  }

  exportToTally() {
    const workbook = new ExcelJS.Workbook();
    const formatDate = (dateString: string) => {
      if (!dateString) return 'start';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: '2-digit'
      }).toUpperCase();
    };
    const startDate = formatDate(this.filteredPOSummaryListParams.posummaryStartDate);
    const endDate = formatDate(this.filteredPOSummaryListParams.posummaryEndDate);
    const sheetName = `purchase_${startDate}_${endDate}`;
    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.columns = [
      { header: 'VENDOR ID', key: 'purchaseorderVendorCode', width: 20 },
      { header: 'TRN', key: 'purchaseorderVendorTRN', width: 25 },
      { header: 'COUNTRY', key: 'purchaseorderVendorCountry', width: 20 },
      { header: 'CITY', key: 'purchaseorderVendorcity', width: 30 },
      { header: 'DATE', key: 'purchaseorderDate', width: 15 },
      { header: 'INVOICE NO', key: 'purchaseorderInvoiceNo', width: 15 },
      { header: 'BILL NO', key: 'costsheetInvoiceNumber', width: 15 },
      { header: 'BILL DATE', key: 'purchaseorderInvoiceDate', width: 15 },
      { header: 'USER NAME', key: 'purchaseorderSalesman', width: 20 },
      { header: 'LEDGER TYPE', key: 'purchaseorderDescription', width: 20 },
      { header: 'SUB-TOTAL AMOUNT', key: 'purchaseorderSubTotal', width: 25 },
      { header: 'DISCOUNT', key: 'purchaseorderDiscount', width: 15 },
      { header: 'TOTAL AMOUNT', key: 'purchaseorderTotalAmount', width: 15 },
      { header: 'VAT', key: 'purchaseorderVAT', width: 15 },
      { header: 'VAT RATE', key: 'purchaseorderVatRate', width: 15 },
      { header: 'NET AMOUNT', key: 'netAmount', width: 15 },
      { header: 'NET VAT', key: 'netVat', width: 15 },
    ];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '4EA72E' },
      };
    });
    if (this.isSalesInvoiceChecked && this.isReturnInvoiceChecked === true) {
      const filteredData = this.filteredPOSummaryList.filter(row => row.type === false);
      filteredData.forEach((row, index) => {
        const primaryAddress = row.costsheetPurchaseOrder.purchaseorderSupplier?.supplierAddress?.find(
          (address: { supplierAddressPrimary: string }) => address.supplierAddressPrimary === "1"
        );
        const formattedPurchaseOrderDate = row.costsheetApprovedDate
          ? new Date(row.costsheetApprovedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const formattedPurchaseOrderInvoiceDate = row.costsheetSupplierInvoiceDate
          ? new Date(row.costsheetSupplierInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const purchaseorderTotalAmount = row.costsheetTotal;
        let purchaseorderMode = "";
        if (row.costsheetVAT === 0) {
          purchaseorderMode = row.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Non Taxable Cash Purchase"
            : "Non Taxable Credit Purchase";
        } else {
          purchaseorderMode = row.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Cash Purchase"
            : "Credit Purchase";
        }
        const netAmount = row.costsheetTotal + row.costsheetVAT;
        const newRow = worksheet.addRow({
          purchaseorderVendorCode: row.costsheetPurchaseOrder.purchaseorderSupplier?.supplierId || '',
          purchaseorderVendorTRN: row.costsheetPurchaseOrder.purchaseorderSupplier?.supplierTaxNumber || '0',
          purchaseorderVendorCountry: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState?.stateCountry?.countryName || ''
            : '',
          purchaseorderVendorcity: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState.stateName || ''
            : '..',
          purchaseorderDate: formattedPurchaseOrderDate || '',
          purchaseorderInvoiceNo: row.costsheetSupplierInvoiceNumber || '',
          costsheetInvoiceNumber:row.costsheetInvoiceNumber || '',
          purchaseorderInvoiceDate: formattedPurchaseOrderInvoiceDate || '',
          purchaseorderSalesman: row.cscreatedBy?.userName || '',
          purchaseorderDescription: purchaseorderMode || '',
          purchaseorderSubTotal: row.costsheetTotal ? parseFloat(row.costsheetTotal) : 0,
          purchaseorderDiscount: 0,
          purchaseorderTotalAmount: purchaseorderTotalAmount || '0',
          purchaseorderVAT: row.costsheetVAT ? parseFloat(row.costsheetVAT) : 0,
          purchaseorderVatRate: this.taxDetails.taxingRate,
          netAmount: netAmount,
          netVat: row.costsheetVAT,
        });
        newRow.eachCell((cell, colNumber) => {
          if (index % 2 === 0) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'DAF2D0' },
            };
          }
          if (colNumber >= 12 && colNumber <= 22) {
            cell.alignment = { horizontal: 'right' };
          }
        });
      });
      const filteredReturnData = this.filteredPOSummaryList.filter(row => row.type === true);
      filteredReturnData.forEach((row, index) => {
        const primaryAddress = row.costsheetReturnSupplier?.supplierAddress?.find(
          (address: { supplierAddressPrimary: string }) => address.supplierAddressPrimary === "1"
        );
        const formattedPurchaseOrderDate = row.costsheetReturnApprovedDate
          ? new Date(row.costsheetReturnApprovedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const formattedPurchaseOrderInvoiceDate = row.costsheetSupplierInvoiceDate
          ? new Date(row.costsheetSupplierInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const purchaseorderTotalAmount = row.costsheetReturnTotal;
        let purchaseorderMode = "";
        if (row.costsheetVAT === 0) {
          purchaseorderMode = row.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Non Taxable Cash Purchase"
            : "Non Taxable Credit Purchase";
        } else {
          purchaseorderMode = row.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Cash Purchase"
            : "Credit Purchase";
        }
        const netAmount = row.costsheetReturnTotal + parseFloat(row.purchaseorderVAT) * -1;
        const newRow = worksheet.addRow({
          purchaseorderVendorCode: row.costsheetReturnSupplier?.supplierId || '',
          purchaseorderVendorTRN: row.costsheetReturnSupplier?.supplierTaxNumber || '0',
          purchaseorderVendorCountry: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState?.stateCountry?.countryName || ''
            : '',
          purchaseorderVendorcity: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState.stateName || ''
            : '..',
          purchaseorderDate: formattedPurchaseOrderDate || '',
          purchaseorderInvoiceNo: row.costsheetSupplierInvoiceNumber || '',
          costsheetInvoiceNumber:row.costsheetInvoiceNumber || '',
          purchaseorderInvoiceDate: formattedPurchaseOrderInvoiceDate || '',
          purchaseorderSalesman: row.csrcreatedBy?.userName || '',
          purchaseorderDescription: purchaseorderMode || '',
          purchaseorderSubTotal: row.costsheetReturnTotal ? parseFloat(row.costsheetReturnTotal) : 0,
          purchaseorderDiscount: 0,
          purchaseorderTotalAmount: purchaseorderTotalAmount,
          purchaseorderVAT: row.purchaseorderVAT ? parseFloat(row.purchaseorderVAT) * -1 : 0,
          purchaseorderVatRate: this.taxDetails.taxingRate,
          netAmount: netAmount,
          netVat: parseFloat(row.purchaseorderVAT) * -1,
        });
        newRow.eachCell((cell, colNumber) => {
          if (index % 2 === 0) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'DAF2D0' },
            };
          }
          if (colNumber >= 12 && colNumber <= 22) {
            cell.alignment = { horizontal: 'right' };
          }
        });
      });
    } else if (this.isSalesInvoiceChecked === true && this.isReturnInvoiceChecked === false) {
      const filteredData = this.filteredPOSummaryList.filter(row => row.type === false);
      filteredData.forEach((row, index) => {
        const primaryAddress = row.costsheetPurchaseOrder.purchaseorderSupplier?.supplierAddress?.find(
          (address: { supplierAddressPrimary: string }) => address.supplierAddressPrimary === "1"
        );
        const formattedPurchaseOrderDate = row.costsheetApprovedDate
          ? new Date(row.costsheetApprovedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const formattedPurchaseOrderInvoiceDate = row.costsheetSupplierInvoiceDate
          ? new Date(row.costsheetSupplierInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const purchaseorderTotalAmount = row.costsheetTotal;
        let purchaseorderMode = "";
        if (row.costsheetVAT === 0) {
          purchaseorderMode = row.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Non Taxable Cash Purchase"
            : "Non Taxable Credit Purchase";
        } else {
          purchaseorderMode = row.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Cash Purchase"
            : "Credit Purchase";
        }
        const netAmount = row.costsheetTotal + row.costsheetVAT;
        const newRow = worksheet.addRow({
          purchaseorderVendorCode: row.costsheetPurchaseOrder.purchaseorderSupplier?.supplierId || '',
          purchaseorderVendorTRN: row.costsheetPurchaseOrder.purchaseorderSupplier?.supplierTaxNumber || '0',
          purchaseorderVendorCountry: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState?.stateCountry?.countryName || ''
            : '',
          purchaseorderVendorcity: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState.stateName || ''
            : '..',
          purchaseorderDate: formattedPurchaseOrderDate || '',
          purchaseorderInvoiceNo: row.costsheetSupplierInvoiceNumber || '',
          costsheetInvoiceNumber:row.costsheetInvoiceNumber || '',
          purchaseorderInvoiceDate: formattedPurchaseOrderInvoiceDate || '',
          purchaseorderSalesman: row.cscreatedBy?.userName || '',
          purchaseorderDescription: purchaseorderMode || '',
          purchaseorderSubTotal: row.costsheetTotal ? parseFloat(row.costsheetTotal) : 0,
          purchaseorderDiscount: 0,
          purchaseorderTotalAmount: purchaseorderTotalAmount || '0',
          purchaseorderVAT: row.costsheetVAT ? parseFloat(row.costsheetVAT) : 0,
          purchaseorderVatRate: this.taxDetails.taxingRate,
          netAmount: netAmount,
          netVat: row.costsheetVAT,
        });
        newRow.eachCell((cell, colNumber) => {
          if (index % 2 === 0) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'DAF2D0' },
            };
          }
          if (colNumber >= 12 && colNumber <= 22) {
            cell.alignment = { horizontal: 'right' };
          }
        });
      });
    } else if (this.isSalesInvoiceChecked === false && this.isReturnInvoiceChecked === true) {
      const filteredData = this.filteredPOSummaryList.filter(row => row.type === true);
      filteredData.forEach((row, index) => {
        const primaryAddress = row.costsheetReturnSupplier?.supplierAddress?.find(
          (address: { supplierAddressPrimary: string }) => address.supplierAddressPrimary === "1"
        );
        const formattedPurchaseOrderDate = row.costsheetReturnApprovedDate
          ? new Date(row.costsheetReturnApprovedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const formattedPurchaseOrderInvoiceDate = row.costsheetSupplierInvoiceDate
          ? new Date(row.costsheetSupplierInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : '';
        const purchaseorderTotalAmount = row.costsheetReturnTotal;
        let purchaseorderMode = "";
        if (row.costsheetVAT === 0) {
          purchaseorderMode = row.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Non Taxable Cash Purchase"
            : "Non Taxable Credit Purchase";
        } else {
          purchaseorderMode = row.costsheetReturnCostSheet.costsheetPurchaseOrder.purchaseorderTransactionType
            ? "Cash Purchase"
            : "Credit Purchase";
        }
        const netAmount = row.costsheetReturnTotal + parseFloat(row.purchaseorderVAT) * -1;
        const newRow = worksheet.addRow({
          purchaseorderVendorCode: row.costsheetReturnSupplier?.supplierId || '',
          purchaseorderVendorTRN: row.costsheetReturnSupplier?.supplierTaxNumber || '0',
          purchaseorderVendorCountry: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState?.stateCountry?.countryName || ''
            : '',
          purchaseorderVendorcity: primaryAddress
            ? primaryAddress.supplierAddressCity?.cityState.stateName || ''
            : '..',
          purchaseorderDate: formattedPurchaseOrderDate || '',
          purchaseorderInvoiceNo: row.costsheetSupplierInvoiceNumber || '',
          costsheetInvoiceNumber:row.costsheetInvoiceNumber || '',
          purchaseorderInvoiceDate: formattedPurchaseOrderInvoiceDate || '',
          purchaseorderSalesman: row.csrcreatedBy.userName,
          purchaseorderDescription: purchaseorderMode || '',
          purchaseorderSubTotal: row.costsheetReturnTotal ? parseFloat(row.costsheetReturnTotal) : 0,
          purchaseorderDiscount: 0,
          purchaseorderTotalAmount: purchaseorderTotalAmount,
          purchaseorderVAT: row.purchaseorderVAT ? parseFloat(row.purchaseorderVAT) * -1 : 0,
          purchaseorderVatRate: this.taxDetails.taxingRate,
          netAmount: netAmount,
          netVat: parseFloat(row.purchaseorderVAT) * -1,
        });
        newRow.eachCell((cell, colNumber) => {
          if (index % 2 === 0) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'DAF2D0' },
            };
          }
          if (colNumber >= 12 && colNumber <= 22) {
            cell.alignment = { horizontal: 'right' };
          }
        });
      });
    }
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, 'purchase_summary.xlsx');
    });
  }

  exportToExcel() {
    this.isExcel = true;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Purchase Summary');
    worksheet.columns = [
      { header: 'Inv No#', key: 'costsheetSupplierInvoiceNumber', width: 20 },
      { header: 'VendorInvoice Date', key: 'formattedcostsheetSupplierInvoiceDate', width: 30 },
      { header: 'CS No#', key: 'costsheetNumber', width: 20 },
      { header: 'Purchase Mode', key: 'purchaseorderTransactionTypeFormatted', width: 25 },
      { header: 'DOC Date', key: 'formattedcostsheetApprovedDate', width: 20 },
      { header: 'Vendor Invoice Number', key: 'costsheetSupplierInvoiceNumber', width: 30 },
      { header: 'Vendor', key: 'purchaseordersupplierDisplayName', width: 30 },
      { header: 'Total Amt', key: 'purchaseorderTotalAmount', width: 15 },
      { header: 'Total Disc', key: 'purchaseorderDiscount', width: 15 },
      { header: 'Net.Amt', key: 'purchaseorderNetAmount', width: 15 },
      { header: 'VAT', key: 'purchaseorderVAT', width: 15 },
      { header: 'NET+VAT', key: 'purchaseorderTotalNet', width: 15 },
      { header: 'Expense', key: 'purchaseorderExpenses', width: 15 }
    ];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell, colIndex) => {
      cell.font = { bold: true };
      if ([7, 8, 9, 10, 11, 12].includes(colIndex)) {
        cell.alignment = { horizontal: 'right' };
      }
    });
    this.filteredPOSummaryList.forEach(row => {
      const formattedcostsheetApprovedDate = row.costsheetApprovedDate
        ? new Date(row.costsheetApprovedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      const formattedcostsheetSupplierInvoiceDate = row.costsheetSupplierInvoiceDate
        ? new Date(row.costsheetSupplierInvoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '';
      let purchaseMode = row.purchaseorderTransactionType ? "Cash" : "Credit";
      if (row.type) {
        purchaseMode = row.purchaseorderTransactionType ? "Cash Return" : "Credit Return";
      }
      const newRow = worksheet.addRow({
        ...row,
        purchaseorderTransactionTypeFormatted: purchaseMode,
        formattedcostsheetApprovedDate: formattedcostsheetApprovedDate,
        formattedcostsheetSupplierInvoiceDate: formattedcostsheetSupplierInvoiceDate
      });
      [7, 8, 9, 10, 11, 12].forEach(colIndex => {
        newRow.getCell(colIndex).alignment = { horizontal: 'right' };
      });
      if (row.type) {
        newRow.getCell(3).font = { color: { argb: 'FF0000' }, bold: true };
      }
    });
    workbook.xlsx.writeBuffer().then((data) => {
      this.isExcel = false;
      const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'purchase_summary.xlsx');
    });
  }

  navigateToCostSheet(costSheetId: any) {

    this.detailsLoad = true;
    this.detailitmestotalParams = {
      'TotalAmount': '0.00',
      'TotalDiscount': '0.00',
      'NetAmount': '0.00',
      'TotalVat': '0.00',
      'TotalCash': '0.00',
      'TotalExpenses': '0.00',
    };
    this.csEachDetailsModal.open();
    this.service.getAllCostsheetDetailsById({ costsheetId: costSheetId, type: 0 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.costsheetItems = [];
        this.expenseList = [];
        this.costSheetDetails = [];
        this.costSheetDetails = rData.data
        rData.data.costsheetItems.forEach((item: any) => {
          const attributevalueContent = item.costsheetItemsId.itemAttribute ? item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueContent : '-';
          const attributevalueCode = item.costsheetItemsId.itemAttribute ? item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode : '-';
          this.costsheetItems.push({
            itemnumber: item.costsheetItemsId.itemasterNumber,
            itemnameView: this.capitalize(item.costsheetItemsId.itemasterNumber) + '-' + this.capitalize(item.costsheetItemsId.itemasterName),
            unitName: item.costsheetItemsId.itemasterUnitId.unitName,
            brandName: item.costsheetItemsId.itemasterBrandId.brandName,
            attributevalueContent: attributevalueContent,
            attributevalueCode: attributevalueCode,
            purchaseitembrand: item.costsheetItemsId.itemasterBrandId.brandId,
            purchaseitemValueId: item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueId,
            costsheetItemQuantity: item.costsheetItemQuantity,
            costsheetItemUnitcost: (item.costsheetItemUnitcost).toFixed(2),
            costsheetItemVAT: (item.costsheetItemVAT).toFixed(2),
            costsheetItemLandedCost: item.costsheetItemLandedCost,
            amount: ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
          });
        });
        let totalExpense = 0;
        rData.data.costsheetExpenses.forEach((expense: any) => {
          this.expenseList.push({
            csexpenseId: expense.csexpenseId,
            expenseTypeName: expense.csexpenseType.expenseTypeName,
            csexpenseCost: expense.csexpenseCost,
            csexpenseType: expense.csexpenseType,
            csexpenseCreatedBy: expense.csexpenseCreatedBy,
            csexpenseCreatedOn: expense.csexpenseCreatedOn,
          });
          totalExpense = Number(totalExpense) + Number(expense.csexpenseCost)
        });
        let totalDiscount = rData.data.costsheetDiscount ? rData.data.costsheetDiscount : 0;
        let totalVAT = rData.data.costsheetVAT ? rData.data.costsheetVAT : 0;
        let totalAmount = rData.data.costsheetTotal ? rData.data.costsheetTotal : 0;
        let NetAmount: number = Number(totalVAT) + (Number(totalAmount) - Number(totalDiscount));
        NetAmount = parseFloat(NetAmount.toFixed(2));
        let Amount: number = ((NetAmount) + Number(totalVAT));
        Amount = parseFloat(Amount.toFixed(2));
        this.detailitmestotalParams = {
          'TotalAmount': Number(totalAmount).toFixed(2),
          'TotalDiscount': (Number(totalDiscount)).toFixed(2),
          'NetAmount': Number(NetAmount).toFixed(2),
          'TotalVat': Number(totalVAT).toFixed(2),
          'TotalCash': Number(Amount).toFixed(2),
          'TotalExpenses': Number(totalExpense ? totalExpense : 0).toFixed(2),
        }
        this.detailsLoad = false;
      }
    });
  }

  navigateToCostSheetReturn(costsheetReturnId: any) {
    console.log("costsheetReturnId=========>" + costsheetReturnId)
    this.detailsLoad = true
    this.detailitmestotalParams = {
      'TotalAmount': '0.00',
      'TotalDiscount': '0.00',
      'NetAmount': '0.00',
      'TotalVat': '0.00',
      'TotalCash': '0.00',
      'TotalExpenses': '0.00',
    };
    this.csReturnDetailsModal.open();
    this.service.getCostSheetReturnById({ costsheetReturnId }).subscribe((rData: any) => {
      if (rData.status !== "Success") return;
      this.costsheetItems = [];
      this.expenseList = [];
      let totalExpense = 0;
      this.costSheetDetails = [];
      this.costSheetDetails = rData.data
      rData.data.costsheetReturnItems.forEach((item: any) => {
        const itemMaster = item.costsheetItemsId.itemMaster;
        const itemAttributes = itemMaster.itemAttribute ? itemMaster.itemAttribute[0].itemattributeValueId : {};
        const attributevalueContent = itemAttributes.attributevalueContent || '-';
        const attributevalueCode = itemAttributes.attributevalueCode || '-';
        const csReturnPurchaseQuantity = Number(item.csReturnPurchaseQuantity);
        const csReturnItemUnitcost = Number(item.csReturnItemUnitcost);
        const csReturnItemVAT = Number(item.csReturnItemVAT);
        const purchaseTotalAmount = (csReturnPurchaseQuantity * csReturnItemUnitcost).toFixed(2);
        const purchaseTotalVAT = (csReturnPurchaseQuantity * csReturnItemVAT).toFixed(2);
        this.costsheetItems.push({
          itemnumber: itemMaster.itemasterNumber,
          unitName: itemMaster.itemasterUnitId.unitName,
          brandName: itemMaster.itemasterBrandId.brandName,
          attributevalueContent,
          attributevalueCode,
          csReturnPurchaseQuantity,
          purchaseTotalAmount,
          purchaseTotalVAT,
          purchaseTotal: (Number(purchaseTotalAmount) + Number(purchaseTotalVAT)).toFixed(2),
          csReturnItemQuantity: item.csReturnItemQuantity,
          csReturntotalAmount: (Number(item.csReturnItemQuantity) * csReturnItemUnitcost).toFixed(2),
          csReturntotalVatAmount: (Number(item.csReturnItemQuantity) * csReturnItemVAT).toFixed(2),
        });
      });
      if (rData.data.costsheetExpenses) {
        rData.data.costsheetExpenses.forEach((expense: any) => {
          this.expenseList.push({
            csexpenseId: expense.csexpenseId,
            expenseTypeName: expense.csexpenseType.expenseTypeName,
            csexpenseCost: expense.csexpenseCost,
            csexpenseType: expense.csexpenseType,
            csexpenseCreatedBy: expense.csexpenseCreatedBy,
            csexpenseCreatedOn: expense.csexpenseCreatedOn,
          });
          totalExpense += Number(expense.csexpenseCost);
        });
      }
      const totalDiscount = rData.data.costsheetDiscount || 0;
      const totalVAT = rData.data.costsheetReturnVAT || 0;
      const totalAmount = rData.data.costsheetReturnTotal || 0;
      let NetAmount = Number(totalVAT) + (Number(totalAmount) - Number(totalDiscount));
      NetAmount = parseFloat(NetAmount.toFixed(2));
      let Amount = (NetAmount + Number(totalVAT));
      Amount = parseFloat(Amount.toFixed(2));
      this.detailitmestotalParams = {
        'TotalAmount': totalAmount.toFixed(2),
        'TotalDiscount': totalDiscount.toFixed(2),
        'NetAmount': NetAmount.toFixed(2),
        'TotalVat': totalVAT.toFixed(2),
        'TotalCash': Amount.toFixed(2),
        'TotalExpenses': totalExpense.toFixed(2),
      };
      this.detailsLoad = false;
    });
  }

  printView(): void {
    this.isPrint = true;
    const printSettings = {
      branchId: this.filteredPOSummaryListParams.branchId,
      companyId: this.filteredPOSummaryListParams.companyId,
      companyName: this.selectedCompanyName,
      branchName: this.selectedBranchName,
      posummaryStartDate: this.filteredPOSummaryListParams.posummaryStartDate,
      posummaryEndDate: this.filteredPOSummaryListParams.posummaryEndDate,
      supplierName: this.filteredPOSummaryListParams.supplierName,
      transactionType: this.filteredPOSummaryListParams.transactionType,
      purchaseType: this.filteredPOSummaryListParams.purchaseType,
      purchaseorderRatedPurchase: this.filteredPOSummaryListParams.purchaseorderRatedPurchase
    };
    this.service.purchaseSummaryPrint(printSettings).subscribe((response: any) => {
      this.isPrint = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      const startDate = this.formatDate(this.filteredPOSummaryListParams.posummaryStartDate);
      const endDate = this.formatDate(this.filteredPOSummaryListParams.posummaryEndDate);
      const fileName = `P-Summary-${startDate}-${endDate}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isPrint = false;
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  };

  print(purchaseOrder: any): void {
    purchaseOrder.isPrint = true;
    const printSettings = {
      companyId: this.filteredPOSummaryListParams.companyId,
      orderId: purchaseOrder.type === false ? purchaseOrder.costsheetId : purchaseOrder.costsheetReturnId,
      printType: 0,
      orderTypeId: purchaseOrder.type === false ? 0 : 1
    };
    this.service.eachPurchaseSummaryPrint(printSettings).subscribe((response: any) => {
      purchaseOrder.isPrint = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = purchaseOrder.costsheetNumber
        ? `P-Summary-${purchaseOrder.costsheetNumber.toUpperCase()}.pdf`
        : `P-Summary-${purchaseOrder.costsheetNumber.toUpperCase()}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        purchaseOrder.isPrint = false;
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  };

  download(purchaseOrder: any): void {
    purchaseOrder.isDownload = true;
    const printSettings = {
      companyId: this.filteredPOSummaryListParams.companyId,
      orderId: purchaseOrder.type === false ? purchaseOrder.costsheetId : purchaseOrder.costsheetReturnId,
      printType: 1,
      orderTypeId: purchaseOrder.type === false ? 0 : 1
    };
    this.service.eachPurchaseSummaryPrint(printSettings).subscribe((response: any) => {
      purchaseOrder.isDownload = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = purchaseOrder.costsheetNumber
        ? `P-Summary-${purchaseOrder.costsheetNumber.toUpperCase()}.pdf`
        : `P-Summary-${purchaseOrder.costsheetNumber.toUpperCase()}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        purchaseOrder.isDownload = false;
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  };

  showDetailedView(isDetailed: boolean) {
    if (!isDetailed) {
      this.isDetailed = true;
      this.service.getCostSheetListSummaryListByFilterDetailed(this.filteredPOSummaryListParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          const transformedData = rData.data.map((item: any) => {
            if (item.returnFlag) {
              return {
                ...item,
                totalAmount: item.totalAmount ? -Math.abs(item.totalAmount) : null,
                totalVat: item.totalVat ? -Math.abs(item.totalVat) : null,
                totalDiscount: item.totalDiscount ? -Math.abs(item.totalDiscount) : null,
                netAmount: item.netAmount ? -Math.abs(item.netAmount) : null,
                netTotalAmount: item.netTotalAmount ? -Math.abs(item.netTotalAmount) : null,
              };
            }
            return item;
          });
          this.POSummaryDetailedList = transformedData;
        }
      });
    } else {
      this.isDetailed = false;
    }
  }

  calculateTotal() {
    this.POSummaryDetailedList.map((costsheet: any) => {
      let totalDiscount = costsheet.totalDiscount ? costsheet.totalDiscount : 0;
      let totalVat = costsheet.totalVat ? costsheet.totalVat : 0;
      let totalAmount = costsheet.costsheetTotal ? costsheet.costsheetTotal : 0;
      // let totalExpenses = costsheet.costsheetTotExpense ? costsheet.costsheetTotExpense : 0;
      let NetAmount: number = totalDiscount > 0
        ? Number((Number(totalAmount) - Number(totalDiscount)).toFixed(2))
        : Number(Number(totalAmount).toFixed(2));
      let purchaseorderTotalNet = (totalAmount + totalVat - totalDiscount).toFixed(2)
      this.totalParams = {
        'TotalAmount': (Number(this.totalParams.TotalAmount) + Number(totalAmount)).toFixed(2),
        'NetAmount': (Number(this.totalParams.NetAmount) + Number(NetAmount)).toFixed(2),
        'TotalVat': (Number(this.totalParams.TotalVat) + Number(totalVat)).toFixed(2),
        'TotalExpenses': '0.00',
        'TotalDiscount': (Number(this.totalParams.TotalDiscount) + Number(totalDiscount)).toFixed(2),
      }
    });
  }

  navigateToCostSheetList(supplierName: any) {
    this.detailsLoad = true;
    this.costsheetDetailsModal.open();
    const params = {
      'companyId': this.selectedCompanyId,
      'branchId': '',
      'costsheetStatus': '',
      'posummaryStartDate': this.filteredPOSummaryListParams['posummaryStartDate'],
      'posummaryEndDate': this.filteredPOSummaryListParams['posummaryEndDate'],
      'transactionType': this.filteredPOSummaryListParams['transactionType'],
      'supplierName': supplierName,
      'CreatedBy': '',
      'purchaseType': 1,
      'purchaseorderRatedPurchase': 1,

    }
    this.supplierName = supplierName;
    this.service.getCostSheetListSummaryListByFilter(params).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.filteredDetailsList = rData.data.costSheets.map((costsheet: any) => {
          let totalDiscount = costsheet.costsheetDiscount ? costsheet.costsheetDiscount : 0;
          let totalVAT = costsheet.costsheetVAT ? costsheet.costsheetVAT : 0;
          let totalAmount = costsheet.costsheetTotal ? costsheet.costsheetTotal : 0;
          const costsheetId = costsheet.costsheetId;
          let NetAmount: number = (Number(totalAmount) - Number(totalDiscount));
          NetAmount = parseFloat(NetAmount.toFixed(2));
          let Amount: number = ((NetAmount) + Number(totalVAT));
          Amount = parseFloat(Amount.toFixed(2));
          this.detailtotalParams = {
            'TotalAmount': (Number(this.detailtotalParams.TotalAmount) + Number(totalAmount)).toFixed(2),
            'NetAmount': (Number(this.detailtotalParams.NetAmount) + Number(NetAmount)).toFixed(2),
            'TotalVat': (Number(this.detailtotalParams.TotalVat) + Number(totalVAT)).toFixed(2),
            'TotalCash': (Number(this.detailtotalParams.TotalCash) + Number(Amount)).toFixed(2),
            'TotalExpenses': (Number(this.detailtotalParams.TotalExpenses) + Number(costsheet.Expenses ? costsheet.Expenses : 0)).toFixed(2),
          }
          return {
            ...costsheet,
            costsheetId: costsheetId,
            costsheetNumber: this.capitalize(costsheet.costsheetNumber),
            purchaseorderTransactionType: costsheet.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true,
            purchaseorderNumber: this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderNumber),
            costsheetStatus: costsheet.costsheetStatus,
            costsheetSupplierInvoiceNumber: this.capitalize(costsheet.costsheetSupplierInvoiceNumber),
            costsheetSupplierInvoiceDate: this.formatDate(costsheet.costsheetSupplierInvoiceDate),
            costsheetTotal: (totalAmount).toFixed(2),
            costsheetDiscount: (totalDiscount).toFixed(2),
            costsheetVAT: (totalVAT).toFixed(2),
            costsheetNetAmount: (NetAmount).toFixed(2),
            costsheetAmount: (Amount.toFixed(2)),
            costsheetExpenses: costsheet.Expenses ? costsheet.Expenses : 0.00
          };
        });
        this.detailsLoad = false;
      }
    });
  }
}