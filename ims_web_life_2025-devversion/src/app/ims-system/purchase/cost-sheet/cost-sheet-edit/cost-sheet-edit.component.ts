import { Component, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import { _isNumberValue } from '@angular/cdk/coercion';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
declare var dymo: any;

@Component({
  selector: 'app-cost-sheet-edit',
  templateUrl: './cost-sheet-edit.component.html',
  styleUrls: ['./cost-sheet-edit.component.css']
})
export class CostSheetEditComponent {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  @ViewChild('ExpenseModal') ExpenseModal !: ModalComponent;
  @ViewChild('BarCodeModal') BarCodeModal !: ModalComponent;
  costSheetForm!: FormGroup;
  expenseParams !: FormGroup;
  tab: string = 'purchase';
  costSheetId!: any;
  savedPurchaseItems: any;
  costsheetNumber: any;
  selectedItem: any;
  purchaseTotal: any;
  salesTotal: any;
  expenseList: any[] = [];
  expenseTypeList: any = [];
  attributeList: any[] = [];
  brandList: any[] = [];
  itemList: any[] = [];
  purchaseTypes: any[] = [];
  userList: any[] = [];
  barCodeItems: any[] = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  salesMarginData: any = [];
  pricestandardData: any = {};
  previousValues: { [key: number]: string } = {};
  searchSubject = new Subject<string>();
  is_btn_active: boolean = false
  poApprovalFlag: boolean = false;
  isCostSheetReadOnly: boolean = false;
  isLoading: boolean = true;
  isExpenseSubmitForm = false;
  showMenu = false;
  printSubmit: boolean = false;
  supplierIscreditallowed: boolean = false;
  poHistory: boolean = false;
  isSelectedAll = true;
  isAdminApproval: boolean = false;
  isSubmitForm = false;
  vat: any = 0.00;
  search = '';
  bufferCost = 0;
  presentStock = 0;
  newStock = 0;
  presentAvgcost = 0.0;
  newAvgcost = 0.0;
  presentRSP = 0.0;
  newRSP = '0.0';
  averagePrice = 0.00;
  salesMargin: any = .05;
  supplierCreditLReached: any = 0.00
  supplierCreditLimit: any = 0.00
  companyId: string = '0';
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;
  partnumber: string = '';
  brandname: string = '';
  typename: string = '';
  purchaseSupplierCredit: string = '';
  itemMasterId!: number;
  itemsLoad: boolean = false;
  filteredParamsPurchase = { page: 1, size: 10 };
  filteredParamsSales = { page: 1, size: 10 };

  filteredParams = {
    'page': 1,
    'size': 10,
  }

  costsheetcols = [
    { field: 'purchaseorderitem', title: 'Part Number' },
    { field: 'purchaseitembrand', title: 'Brand' },
    { field: 'purchaseitemValue', title: 'Type' },
    { field: 'purchaseitemQuantity', title: 'Quantity', template: 'purchaseitemQuantity', headerClass: 'justify-start' },
    { field: 'purchaseitemUnitcost', title: 'Unit Price', template: 'purchaseitemUnitcost', headerClass: 'justify-start' },
    { field: 'purchaseitemSubTotal', title: 'Sub Total', template: 'purchaseitemSubTotal', headerClass: 'justify-start' },
    { field: 'purchaseitemVAT', title: 'VAT', template: 'purchaseitemVAT', headerClass: 'justify-start' },
    { field: 'amount', title: 'Total', template: 'amount', headerClass: 'justify-start' },
    { field: 'landingCost', title: 'Landing Cost', template: 'landingCost', headerClass: 'justify-start' },
  ];

  purchaseHistorycols: any[] = [
    { field: 'costsheetNumber', title: 'Cost-Sheet No' },
    { field: 'supplierName', title: 'Vendor Name' },
    { field: 'costsheetUpdatedOn', title: 'Stock Date' },
    { field: 'costsheetItems', title: 'Qty', headerClass: 'rightHead', sort: false },
    { field: 'itemMasterFob', title: 'FOB Cost', headerClass: 'rightHead', sort: false },
    { field: 'costsheetItemLandedCost', title: 'Landed Cost', headerClass: 'rightHead', sort: false },
  ];

  salesHistorycols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'salesorderInvoiceDate', title: 'Sale Date' },
    { field: 'customerName', title: 'Customer Name' },
    { field: 'salesItemQuantity', title: 'Quantity', headerClass: 'rightHead', sort: false },
    { field: 'salesItemUnitprice', title: 'Unit Price', headerClass: 'rightHead', sort: false },
    { field: 'salesItemNetprice', title: 'Net Price', headerClass: 'rightHead', sort: false },
  ];

  expensecols = [
    { field: 'expenseTypeName', title: 'Expense Type' },
    { field: 'csexpenseCost', title: 'Amount' },
    // { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private service: PostAuthService,
    public fb: FormBuilder,
    public itemasterService: ItemMasterService,
    private appService: AppService) {
    this.costSheetForm = this.fb.group({
      isCustomer: [false],
      isSalesman: [false],
      isAdvancerequired: [false],
      isItemNumberAllowed: [false],
      isBrandAllowed: [false],
      isItemTypeAllowed: [false],
      customerName: [''],
      companyName: [''],
      branchName: [''],
      salesName: [''],
      costsheetId: [''],
      purchaseorderId: [''],
      purchaseorderDate: [''],
      costsheetPurchaseOrder: [Object],
      costsheetSalesmanId: [''],
      costsheetSupplierInvoiceNumber: ['', [Validators.required]],
      costsheetSupplierInvoiceDate: ['', [Validators.required]],
      costsheetTransactionType: [''],
      costsheetSupplierCreditPeriod: [''],
      costsheetSupplierCreditAvailable: [''],
      costsheetItems: this.fb.array([]),
      // barCodeItems: this.fb.array([]),
      costsheetExpenses: [Object],
      costsheetNote: [''],
      costsheetRejectReason: [''],
      costsheetTotal: ['0.00'],
      costsheetDiscount: ['0.00'],
      costsheetVAT: ['0.00'],
      costsheetNetAmount: ['0.00'],
      totalPurchaseCost: ['0.00'],
      costsheetAdvanceAmount: ['0.00'],
      supplierName: [''],
      supplierCountryCode: [''],
      supplierContactNumber: [''],
      supplierEmail: [''],
      purchaseorderNumber: [''],
      purchaseorderType: [''],
      purchaseorderReference: [''],
      advancePercentage: [''],
      costsheetStatus: [0],
      branchDetails: [Object],
      expenseTotal: [''],
      costsheetNumber: [''],
      companyId: [''],
      purchaseorderRoundoff: ['0.00'],
      finalNetAmountView: ['0.00'],
      purchaseorderTotal: ['0.00'],
      purchaseorderVAT: ['0.00'],
      purchaseNetAmount: ['0.00'],
      expenseTotalView: ['0.00'],
      costsheetVATView: ['0.00'],
      costsheetDiscountView: ['0.00'],
      costsheetTotalView: ['0.00'],
      costsheetNetAmountView: ['0.00'],
      costsheetAdvanceAmountView: ['0.00'],
      purchaseorderTransactionType: [''],
      cscreatedUser: [''],
      cscreatedOn: [''],
      costsheetApprovedBy: [''],
      costsheetApprovedDate: [''],
    });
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

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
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

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.costSheetId = Number(atob(atob(params['param'])));
    });
    if (this.costSheetId != 0) {
      this.getCostSheetDetailsById();
    }
    this.getAllExpenseType();
    this.searchSubject.pipe(
      debounceTime(300),
      switchMap(partNumber => {
        return this.itemasterService.getUniqueItemMasterListByBranchId({
          companyId: this.costSheetForm.value.costsheetPurchaseOrder.purchaseorderCompany.companyId,
          partNumber: partNumber
        });
      })
    ).subscribe((rdata: any) => {
      if (rdata.status === 'Success') {
        this.itemList = rdata.data.map((item: any) => {
          return {
            ...item,
            itemasterId: item.itemasterId,
            itemasterNumber: this.capitalize(item.itemasterNumber),
            unitName: " (" + this.capitalize(item.itemasterUnitId.unitName) + ")",
            itemUnitId: item.itemasterUnitId.unitID,
            itemasterNameView: this.capitalize(item.itemasterNumber) + '-' + this.capitalize(item.itemasterName),
          };
        });
      }
    });
    if (typeof dymo !== 'undefined' && dymo.label && dymo.label.framework) {
      dymo.label.framework.init();
    } else {
      console.error('DYMO SDK not loaded or Web Service not running');
    }
  }

  getPurchaseTypes() {
    this.service.purchase_order_list().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.purchaseTypes = rData.data
      }
    });
  }

  toggleMenu(): void {
    this.showMenu = !this.showMenu;
  }

  toggleCheckbox(controlName: string, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.costSheetForm.patchValue({
      [controlName]: isChecked,
    });
  }

  printView(): void {
    this.showMenu = false
    this.printSubmit = true;
    const printSettings = {
      companyId: this.costSheetForm.value.costsheetPurchaseOrder.purchaseorderCompany.companyId,
      orderId: this.costSheetId,
      printType: 0,
      isitemNumberFlag: this.costSheetForm.value.isItemNumberAllowed,
      isbrandFlag: this.costSheetForm.value.isBrandAllowed,
      isitemTypeFlag: this.costSheetForm.value.isItemTypeAllowed,
    };
    this.service.costSheetPrint(printSettings).subscribe((response: any) => {
      this.printSubmit = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = this.costsheetNumber
        ? `${this.costsheetNumber.toUpperCase()}.pdf`
        : `${this.costsheetNumber.toUpperCase()}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.printSubmit = false;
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

  pdfView(): void {
    this.showMenu = false
    this.printSubmit = true;
    const printSettings = {
      companyId: this.costSheetForm.value.costsheetPurchaseOrder.purchaseorderCompany.companyId,
      orderId: this.costSheetId,
      printType: 1,
      isitemNumberFlag: this.costSheetForm.value.isItemNumberAllowed,
      isbrandFlag: this.costSheetForm.value.isBrandAllowed,
      isitemTypeFlag: this.costSheetForm.value.isItemTypeAllowed,
    };
    this.service.costSheetPrint(printSettings).subscribe((response: any) => {
      this.printSubmit = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = this.costsheetNumber
        ? `${this.costsheetNumber.toUpperCase()}.pdf`
        : `${this.costsheetNumber.toUpperCase()}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.printSubmit = false;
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

  getAllBrandList() {
    this.service.brand_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data;
      }
    });
  }

  getAllExpenseType() {
    this.service.expense_type_list().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.expenseTypeList = rData.data
      } else {
      }
    });
  }

  getTaxingSchemeBycompanyId($event: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vat = parseFloat(rData.data.taxingRate) / 100;
      }
    });
  }

  reset_form() {
    this.isSubmitForm = false;
    this.expenseParams = this.fb.group({
      expenseId: ['', [Validators.required, Validators.maxLength(6)]],
      csexpenseCost: ['', [Validators.required, Validators.maxLength(6)]],
      expenseDescription: ['',]
    });
  }

  getAllUserList() {
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
        this.setSalesmanName();
      }
    });
  }

  openPurchaseOrderPage(event: MouseEvent, poid: any) {
    event.preventDefault();
    const baseUrl = `${window.location.origin}/#/access-module/purchase/purchase-create`;
    const param = btoa(btoa(poid));
    const fullUrl = `${baseUrl}?param=${param}`;
    window.open(fullUrl, '_blank');
  }

  getCostSheetDetailsById() {
    this.service.getAllCostsheetDetailsById({ costsheetId: this.costSheetId, type: 0 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        // this.loadInitialData(rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId);
        this.getTaxingSchemeBycompanyId(rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId);
        this.companyId = rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId;
        const costsheetStatus = rData.data.costsheetStatus;
        this.isCostSheetReadOnly = [1, 2, 4].includes(costsheetStatus);
        const purchaseNetAmount = parseFloat(
          (
            (rData.data.costsheetTotal || 0) +
            (rData.data.costsheetVAT || 0) -
            (rData.data.costsheetDiscount || 0)
          ).toFixed(2)
        );
        const advancePercentage = parseFloat(
          rData.data.costsheetPurchaseOrder != null
            ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypePercentage
            : 0
        );
        const purchaseAdvanceAmount = (purchaseNetAmount * (advancePercentage / 100));
        this.costsheetNumber = rData.data.costsheetNumber;
        // let finalAmount: number;
        // if (rData.data.costsheetPurchaseOrder.purchaseorderRoundoff === null || rData.data.costsheetPurchaseOrder.purchaseorderRoundoff === '' || rData.data.costsheetPurchaseOrder.purchaseorderRoundoff === '0.00') {
        //   finalAmount = purchaseNetAmount;
        // } else {
        //   finalAmount = purchaseNetAmount - rData.data.costsheetPurchaseOrder.purchaseorderRoundoff;
        // }
        if (rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierIscreditallowed == true) {
          this.purchaseSupplierCredit = rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached == null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) + " / " + rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) : (parseFloat(rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit) - parseFloat(rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached)).toFixed(2) + " / " + rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
          this.supplierCreditLReached = rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierCreditLReached : "0.00";
          this.supplierCreditLimit = rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) : "0.00";
        } else {
          this.purchaseSupplierCredit = "Not Allowed";
        }
        this.costSheetForm.patchValue({
          companyId: rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId,
          branchName: rData.data.costsheetBranch != null ? rData.data.costsheetBranch.branchName : "",
          companyName: rData.data.costsheetPurchaseOrder?.purchaseorderCompany != null ? rData.data.costsheetPurchaseOrder?.purchaseorderCompany.companyName : "-",
          isCustomer: rData.data.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsCustomerFlag : "false",
          isSalesman: rData.data.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsSalesFlag : "false",
          isAdvancerequired: rData.data.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypeIsAdvanceFlag : "false",
          advancePercentage: rData.data.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypePercentage : 0,
          costsheetId: rData.data.costsheetId,
          purchaseorderId: rData.data.costsheetPurchaseOrder.purchaseorderId,
          costsheetPurchaseOrder: rData.data.costsheetPurchaseOrder,
          costsheetSupplierInvoiceNumber: rData.data.costsheetSupplierInvoiceNumber,
          costsheetRejectReason: rData.data.costsheetRejectReason,
          costsheetSupplierInvoiceDate: rData.data.costsheetSupplierInvoiceDate,
          costsheetStatus: rData.data.costsheetStatus,
          costsheetNote: rData.data.costsheetNote,
          costsheetTotal: rData.data.costsheetTotal,
          costsheetDiscount: rData.data.costsheetDiscount,
          costsheetVAT: rData.data.costsheetVAT ? (rData.data.costsheetVAT).toFixed(2) : "0.00",
          customerName: rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerId != null ? rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerType == 2 ? this.capitalize(rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerContactName) : this.capitalize(rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerCompanyName) : "",
          costsheetSalesmanId: rData.data.costsheetPurchaseOrder.purchaseorderSalesmanId,
          costsheetNetAmount: ((rData.data.costsheetTotal || 0) + (rData.data.costsheetVAT || 0) - (rData.data.costsheetDiscount || 0)).toFixed(2),
          totalPurchaseCost: ((rData.data.costsheetTotal || 0) + (rData.data.costsheetVAT || 0) - (rData.data.costsheetDiscount || 0)).toFixed(2),
          supplierName: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName : "",
          supplierCountryCode: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierCountryCode : "",
          supplierContactNumber: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierContactNumber : "",
          supplierEmail: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierEmail : "",
          purchaseorderNumber: this.capitalize(rData.data.costsheetPurchaseOrder.purchaseorderNumber),
          purchaseorderType: rData.data.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypeName : "",
          purchaseorderReference: rData.data.costsheetPurchaseOrder.purchaseorderReference,
          costsheetSupplierCreditPeriod: rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierPaymentTerms.paymentTermsDueDays + " Days" : "-",
          costsheetSupplierCreditAvailable: this.purchaseSupplierCredit,
          branchDetails: rData.data.costsheetBranch,
          costsheetNumber: rData.data.costsheetNumber,
          costsheetAdvanceAmount: (purchaseAdvanceAmount).toFixed(2),
          purchaseorderRoundoff: rData.data.costsheetPurchaseOrder.purchaseorderRoundoff,
          finalNetAmountView: ['0.00'],
          purchaseorderTransactionType: (rData.data.costsheetPurchaseOrder.purchaseorderTransactionType).toString(),
          cscreatedUser: rData.data.cscreatedBy ? rData.data.cscreatedBy.userName : "-",
          cscreatedOn: rData.data.costsheetCreatedOn ? rData.data.costsheetCreatedOn : "-",
          costsheetApprovedBy: rData.data.costsheetApprovedBy ? rData.data.costsheetApprovedBy.userName : null,
          costsheetApprovedDate: rData.data.costsheetApprovedDate ? rData.data.costsheetApprovedDate : null,
        });
        this.supplierIscreditallowed = this.costSheetForm.value.costsheetPurchaseOrder.purchaseorderSupplier.supplierIscreditallowed;
        this.expenseList = [];
        rData.data.costsheetExpenses.forEach((expense: any) => {
          this.expenseList.push({
            csexpenseId: expense.csexpenseId,
            expenseTypeName: expense.csexpenseType.expenseTypeName,
            csexpenseCost: expense.csexpenseCost,
            csexpenseType: expense.csexpenseType,
            csexpenseCreatedBy: expense.csexpenseCreatedBy,
            csexpenseCreatedOn: expense.csexpenseCreatedOn,
            action: 'Delete'
          });
        });
        this.expenseList = this.expenseList.map((expense, index) => ({
          ...expense,
          index: index + 1
        }));
        this.getDatasForPurchase(rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId, rData.data.costsheetItems);
      }
    });
  }

  getDatasForPurchase(companyId: any, purchaseItems: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data.brandDetails;
        this.attributeList = rData.data.attributeList;
        this.purchaseTypes = rData.data.purchaseTypes;
        this.userList = rData.data.userList;
        this.pricestandardData = rData.data.pricestandardData;
        if (rData.data.settingsData.settingsPoApproval != 0) {
          this.isAdminApproval = true;
          //this.salesMargin = rData.data.settingsData.settingsSalesMargin !== null ? rData.data.settingsData.settingsSalesMargin / 100 : 0;
        }
        this.salesMarginData = rData.data.marginList;
        this.setSalesmanName();
        if (this.pricestandardData) this.setCostSheetItems(purchaseItems)
      }
    });
  }

  setSalesmanName() {
    const salesmanId = this.costSheetForm.get('costsheetSalesmanId')?.value;
    const matchedUser = this.userList.find((user: any) => user.userId === salesmanId);
    if (matchedUser) {
      this.costSheetForm.patchValue({
        salesName: matchedUser.userName
      });
    }
  }

  get costsheetItems(): FormArray {
    return this.costSheetForm.get('costsheetItems') as FormArray;
  }

  toggleSelection(event: any, index: number) {
    const checked = event.target.checked;
    this.barCodeItems[index].isSelected = checked;
    this.isSelectedAll = false;
  }

  toggleAllSelection(event: any) {
    const checked = event.target.checked;
    this.barCodeItems.forEach(ctrl => {
      ctrl.isSelected = checked;
    });
  }

  setCostSheetItems(purchaseItems: any) {
    this.savedPurchaseItems = purchaseItems;
    purchaseItems.forEach((item: any) => {
      const outputArray: any[] = [];
      item.costsheetItemsId.itemAttribute.forEach((attrItem: any) => {
        const parentAttribute = attrItem.itemattributeParentId;
        const existingAttribute = outputArray.find(attr => attr.attributeId === parentAttribute.attributeId);
        if (existingAttribute) {
          existingAttribute.attributeValueItems.push(attrItem.itemattributeValueId);
        } else {
          const newAttribute = {
            ...parentAttribute,
            attributeValueItems: [attrItem.itemattributeValueId]
          };
          outputArray.push(newAttribute);
        }
      });
      this.costsheetItems.push(this.fb.group({
        costsheetItemId: [item.costsheetItemId],
        purchaseorderitemId: [item.costsheetItemsId],
        purchaseorderitemMaster: [item.costsheetItemsId.itemasterId],
        purchaseorderitem: [item.costsheetItemsId.itemasterNumber],
        purchaseordername: [item.costsheetItemsId.itemasterName],
        purchaseitembrand: [item.costsheetItemsId.itemasterBrandId.brandId],
        purchaseitemValueId: [item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueId],
        purchaseitemQuantity: [item.costsheetItemQuantity],
        costsheetItemQuantity: [item.costsheetItemQuantity],
        purchaseitemUnitcost: item.costsheetItemUnitcost,
        costsheetItemUnitcost: item.costsheetItemUnitcost,
        costsheetItemUnitcostview: this.pricestandardData ? this.formatPrice(Number(item.costsheetItemUnitcost), this.pricestandardData['priceStandardName'], false) : item.costsheetItemUnitcost,
        costsheetItemLandedCost: item.costsheetItemLandedCost,
        costsheetItemLandedCostview: this.pricestandardData ? this.formatPrice(item.costsheetItemLandedCost, this.pricestandardData['priceStandardName'], false) : item.costsheetItemLandedCost,
        purchaseitemVAT: (item.costsheetItemVAT).toFixed(2),
        costsheetItemVAT: (item.costsheetItemVAT).toFixed(2),
        costsheetItemVATView: this.pricestandardData ? this.formatPrice(item.costsheetItemVAT, this.pricestandardData['priceStandardName'], false) : item.costsheetItemVAT,
        amount: ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
        amountView: this.pricestandardData ? this.formatPrice((Number(((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2))), this.pricestandardData['priceStandardName'], false) : ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
        costsheetItemsId: item.costsheetItemsId,
        costsheetItemCreatedOn: item.costsheetItemCreatedOn,
        costsheetItemUpdatedOn: item.costsheetItemUpdatedOn,
        purchaseitemName: item.costsheetItemsId.itemasterName,
        attributeList: [outputArray],
        brandName: item.costsheetItemsId.itemasterBrandId.brandName,
        typeName: item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueContent,
      }));
    });
    this.itemList = purchaseItems.map((item: any) => {
      return {
        ...item,
        itemasterId: item.costsheetItemsId.itemasterId,
        itemasterNumber: this.toUpperCase(item.costsheetItemsId.itemasterNumber),
        unitName: " (" + this.capitalize(item.costsheetItemsId.itemasterUnitId.unitName) + ")",
        itemUnitId: item.costsheetItemsId.itemasterUnitId.unitID,
        itemasterNameView: this.capitalize(item.costsheetItemsId.itemasterNumber) + '-' + this.capitalize(item.costsheetItemsId.itemasterName),
        itemasterName: this.capitalize(item.costsheetItemsId.itemasterName)
      };
    });
    this.totalCostCalculation();
  }

  getSelectedItemName(index: number): string {
    const purchaseItemsFormArray = this.costsheetItems as FormArray;
    if (!purchaseItemsFormArray || purchaseItemsFormArray.length <= index) {
      return '';
    }
    const selectedId = purchaseItemsFormArray.at(index).get('purchaseorderitemMaster')?.value;
    const selectedItem = this.itemList.find(item => item.itemasterId === selectedId);
    return selectedItem ? selectedItem.itemasterName : '';
  }

  onCostChange(eachItem: any, i: number): void {
    const index = this.costSheetForm.value.costsheetItems.findIndex((item: any) => item.purchaseorderitem === eachItem.controls.purchaseorderitem.value && item.purchaseitembrand == eachItem.controls.purchaseitembrand.value && item.purchaseitemValueId == this.costSheetForm.get('costsheetItems')?.value[i].purchaseitemValueId);
    if (index == i) {
      const quantity = eachItem.controls.costsheetItemQuantity.value;
      const unitCost = ((!(eachItem.controls.costsheetItemUnitcostview.value)) || (eachItem.controls.costsheetItemUnitcostview.value == '')) ? 0 : this.parseFormattedPrice(eachItem.controls.costsheetItemUnitcostview.value, this.pricestandardData['priceStandardName']);
      this.vat = this.costSheetForm.value.costsheetPurchaseOrder.purchaseorderSupplier.supplierIsVAT ? this.vat : 0;
      const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
      const amount = (quantity * unitCost + parseFloat(vat)).toFixed(2);
      this.costsheetItems.at(i).patchValue({
        costsheetItemVAT: vat,
        amount: amount,
        costsheetItemVATView: this.formatPrice(Number(vat), this.pricestandardData['priceStandardName'], false),
        amountView: this.formatPrice(Number(amount), this.pricestandardData['priceStandardName'], false),
        costsheetItemUnitcost: unitCost,
        costsheetItemUnitcostview: this.formatPrice(Number(unitCost), this.pricestandardData['priceStandardName'], false),
      });
      const totalPurchase = this.costSheetForm.value.costsheetItems.reduce((total: number, item: any) => {
        return total + (item.costsheetItemQuantity * item.costsheetItemUnitcost);
      }, 0);
      const purchaseVAT = totalPurchase * parseFloat(this.vat);
      const purchaseNetAmount = totalPurchase + purchaseVAT - (this.costSheetForm.value.purchaseorderDiscount || 0);
      this.costSheetForm.patchValue({
        purchaseorderTotal: totalPurchase.toFixed(2),
        purchaseorderVAT: (purchaseVAT).toFixed(2),
        purchaseNetAmount: purchaseNetAmount.toFixed(2),

      });
      this.totalCostCalculation(true);
    } else {
      this.appService.createToast('Duplicate Item Detected', 'warning');
    }
  }

  onDiscard(event: any) {
    // if (this.costSheetForm.dirty || this.expenseParams.dirty) {
    Swal.fire({
      icon: 'warning',
      title: 'Discard this Cost Sheet?',
      text: "The changes may not be saved and redirect to cost sheet list. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'DISCARD',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result: any) => {
      if (result.value) {
        this.router.navigate(['/access-module/purchase/cost-sheet-list']);
      }
    });
    // } else {
    //   this.router.navigate(['/access-module/purchase/cost-sheet-list']);
    // }
  }

  onClose() {
    this.router.navigate(['/access-module/purchase/cost-sheet-list']);
  }

  getSystemsettingsData() {
    this.service.get_settings_details({ settingsId: "1" }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        if (rData.data.settingsPoApproval != 0) {
          this.isAdminApproval = true;
          this.poApprovalFlag = true;
        }
        if (rData.data.settingsPoApproval == 0) {
          this.bufferCost = rData.settingsAllowedBuffer;
        }
      }
    });
  }

  toggleExpenseModal() {
    this.reset_form();
    this.ExpenseModal.open();
  }

  toggleBarCodeModal() {
    let costsheetItemsArray = this.costSheetForm.get('costsheetItems') as FormArray;
    // Copy values into your normal array
    this.barCodeItems = costsheetItemsArray.value;
    this.barCodeItems = this.barCodeItems.map(item => ({
      ...item,
      isSelected: true
    }));
    this.BarCodeModal.open();
  }

  addExpense() {
    this.isExpenseSubmitForm = true;
    if (this.expenseParams.valid) {
      const expense = this.expenseTypeList.find((item: any) => item.expenseTypeId === this.expenseParams.value.expenseId);
      if (expense) {
        const newExpense = {
          expenseTypeName: expense.expenseTypeName,
          csexpenseCost: this.expenseParams.value.csexpenseCost,
          csexpenseType: expense,
        };
        this.expenseList = [...this.expenseList, newExpense];
        this.expenseList = this.expenseList.map((expense, index) => ({
          ...expense,
          index: index + 1
        }));
        this.ExpenseModal.close();
        this.totalCostCalculation();
      }
    }
  }

  updateCostSheet() {
  }

  submitFunction(event: any) {
    if (!this.checkCreditUsage()) {
      this.appService.createToast('Credit Limit Exceeded', 'danger');
      return
    }
    if (this.costSheetForm.valid) {
      if (this.costSheetForm.value.costsheetStatus != 3) {
        this.costSheetForm.patchValue({
          costsheetStatus: event
        });
      }
      this.costSheetForm.patchValue({
        costsheetExpenses: this.expenseList
      })
      this.service.cost_sheet_updation(this.costSheetForm.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          if (event == 0) {
            this.appService.createToast('Cost Sheet Updated As Draft Successfully', 'success');
          } else if (event == 2) {
            this.appService.createToast('Cost Sheet Items Added To Stock Successfully', 'success');
          } else if (event == 1) {
            this.appService.createToast('Cost Sheet Send to Admin Approval Successfully', 'success');
          }
          this.router.navigate(['/access-module/purchase/cost-sheet-list']);
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    }
  }

  checkCreditUsage() {
    let finalNetAmount = parseFloat(this.costSheetForm.value.finalNetAmountView.toString().replace(/,/g, '')) || 0;
    let creditLimit = parseFloat(this.supplierCreditLimit) || 0;
    let supplierCreditReached = parseFloat(this.supplierCreditLReached) || 0;
    let remainingCredit = supplierCreditReached ? (creditLimit - supplierCreditReached) : creditLimit;
    let formValue = this.costSheetForm.value;
    if (formValue.purchaseorderTransactionType === 'Credit') {
      formValue.purchaseorderTransactionType = 0;
    } else if (formValue.purchaseorderTransactionType === 'Cash') {
      formValue.purchaseorderTransactionType = 1;
    }
    if (formValue.purchaseorderTransactionType != 1 && this.supplierIscreditallowed && finalNetAmount > remainingCredit) {
      return false;
    } else {
      return true;
    }
  }

  deleteExpense(expense: any) {
    const index = this.expenseList.findIndex((item: any) => item.index === expense.index);
    this.expenseList.splice(index, 1);
    this.expenseList = this.expenseList.map((expense, index) => ({
      ...expense,
      index: index + 1
    }));
    this.totalCostCalculation(true);
  }

  totalCostCalculation(costChange = false) {
    const totalxpenseCost = this.expenseList.reduce((total, item) => {
      return parseFloat(total) + parseFloat(item.csexpenseCost);
    }, 0);
    let costsheeTotal = 0.00;
    let TotalcostsheeAmount = 0.00;
    const costsheetItemsFormArray = this.costSheetForm.get('costsheetItems') as FormArray;
    const totalcostSheet = costsheetItemsFormArray.controls.reduce((total, control) => {
      const purchaseitemQuantity = control.get('costsheetItemQuantity')?.value;
      const purchaseitemUnitcost = control.get('costsheetItemUnitcost')?.value;
      const itemTotal = purchaseitemQuantity * purchaseitemUnitcost;
      costsheeTotal += itemTotal;
      return total + itemTotal;
    }, 0);
    // const costsheetVAT = costsheeTotal * parseFloat(this.vat);
    const costsheetVAT = costChange ? Number(this.costSheetForm.get('purchaseorderVAT')?.value) : Number(this.costSheetForm.get('costsheetVAT')?.value);
    costsheetItemsFormArray.controls.forEach((control, index) => {
      const purchaseitemQuantity = control.get('costsheetItemQuantity')?.value;
      const purchaseitemUnitcost = control.get('costsheetItemUnitcost')?.value;
      const totalunitcost = purchaseitemQuantity * purchaseitemUnitcost;
      const calculatedPercentage = totalcostSheet > 0 ? (totalunitcost * 100) / totalcostSheet : 0;
      const landedCost = ((totalunitcost + (totalxpenseCost * calculatedPercentage) / 100) / purchaseitemQuantity).toFixed(2);
      control.get('costsheetItemLandedCost')?.patchValue(landedCost !== 'Infinity' ? landedCost : '0.00');
    });
    TotalcostsheeAmount = totalcostSheet;
    const costsheetNetAmount = totalcostSheet + totalxpenseCost - (this.costSheetForm.get('costsheetDiscount')?.value || 0);
    let finalAmount: number;
    if (this.costSheetForm.get('purchaseorderRoundoff')?.value === null || this.costSheetForm.get('purchaseorderRoundoff')?.value === '' || this.costSheetForm.get('purchaseorderRoundoff')?.value === '0.00') {
      finalAmount = costsheetNetAmount;
    } else {
      finalAmount = (costsheetNetAmount) + this.costSheetForm.get('purchaseorderRoundoff')?.value;
    }
    this.costSheetForm.patchValue({
      expenseTotal: totalxpenseCost.toFixed(2),
      costsheetTotal: costsheeTotal.toFixed(2),
      costsheetVAT: costsheetVAT.toFixed(2),
      costsheetNetAmount: (costsheetNetAmount + costsheetVAT).toFixed(2),
      totalCostsheetAmount: TotalcostsheeAmount.toFixed(2),
      finalNetAmountView: this.formatPrice(Number((finalAmount + costsheetVAT).toFixed(2)), this.pricestandardData['priceStandardName'], false),
      costsheetVATView: this.formatPrice(Number((costsheetVAT.toFixed(2))), this.pricestandardData['priceStandardName'], false),
      costsheetDiscountView: this.formatPrice(Number((this.costSheetForm.value.costsheetDiscount)), this.pricestandardData['priceStandardName'], false),
      costsheetTotalView: this.formatPrice(Number((costsheeTotal.toFixed(2))), this.pricestandardData['priceStandardName'], false),
      costsheetNetAmountView: this.formatPrice(Number(((costsheetNetAmount + costsheetVAT).toFixed(2))), this.pricestandardData['priceStandardName'], false),
      costsheetAdvanceAmountView: this.formatPrice(Number((this.costSheetForm.value.costsheetAdvanceAmount)), this.pricestandardData['priceStandardName'], false),
      expenseTotalView: this.formatPrice(Number((totalxpenseCost).toFixed(2)), this.pricestandardData['priceStandardName'], false),
    });
    if (this.costSheetForm.get('costsheetStatus')?.value === 0) {
      if (this.bufferCost < totalxpenseCost) {
        this.isAdminApproval = true;
        this.appService.createToast('Total Expense is Exceeded from the Buffer Expense set from the Admin Panel.', 'warning');
      } else if (!this.poApprovalFlag) {
        this.isAdminApproval = false;
      }
    }
  }

  onPartChange(event: any, index: number): void {
    const partNumber = event.target.value;
    if (this.previousValues[index] !== partNumber) {
      this.previousValues[index] = partNumber;
      this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: this.costSheetForm.value.companyId, partNumber: partNumber }).subscribe((rdata: any) => {
        if (rdata.status == 'Success') {
          this.itemList = rdata.data.map((item: any) => {
            return {
              ...item,
              itemasterId: item.itemasterId,
              itemasterNumber: this.capitalize(item.itemasterNumber),
            };
          });
        }
      });
    }
  }

  getSubTotal(costsheetItemQuantity: any, costsheetItemUnitcost: any): string {
    const quantity = costsheetItemQuantity;
    const unitCost = costsheetItemUnitcost;
    const subTotal = this.formatPrice(Number((quantity * unitCost).toFixed(2)), this.pricestandardData['priceStandardName'], false);
    return subTotal;
  }

  // changeServer(data: any) {
  //   this.filteredParams.page = data.current_page;
  //   this.filteredParams.size = data.pagesize;
  //   this.togglePreviousHistoryModal(data, 0);
  // }

  changePurchaseServer(data: any) {
    this.filteredParamsPurchase.page = data.current_page;
    this.filteredParamsPurchase.size = data.pagesize;
    this.itemsLoad = true;
    this.loadPurchaseHistory(this.selectedItem);
  }

  changeSalesServer(data: any) {
    this.filteredParamsSales.page = data.current_page;
    this.filteredParamsSales.size = data.pagesize;
    this.itemsLoad = true;
    this.loadSalesHistory(this.selectedItem);
  }

  togglePreviousHistoryModal(costSheetitem: any, index: number): void {
    this.selectedItem = costSheetitem.value;
    this.itemMasterId = costSheetitem?.value?.costsheetItemsId?.itemasterId || 0;
    this.partnumber = costSheetitem?.value?.costsheetItemsId?.itemasterNumber || '';
    this.brandname = costSheetitem?.value?.costsheetItemsId?.itemasterBrandId?.brandName || '';
    this.typename = costSheetitem?.value?.costsheetItemsId?.itemAttribute[0]?.itemattributeValueId?.attributevalueCode || '';
    this.tab = 'purchase';
    this.isLoading = true;
    this.poHistory = true;
    this.loadPurchaseHistory(costSheetitem);
    this.loadSalesHistory(costSheetitem);
    this.PreviousHistoryModal.open();
  }

  loadPurchaseHistory(costSheetitem: any) {
    this.service.getItem_transaction_details_by_masterId({
      itemMasterId: this.itemMasterId,
      companyId: this.costSheetForm.value.companyId,
      page: this.filteredParamsPurchase.page - 1,
      size: this.filteredParamsPurchase.size
    }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.itemsLoad = false;
        const purchaseHistory = rData.data.purchaseHistory;
        this.totalRowsPO = purchaseHistory.totalElements;
        this.purchaseHistoryList = purchaseHistory.content.map((item: any) => ({
          ...item,
          supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
          costsheetNumber: this.capitalize(item.costsheetNumber),
          costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
        }));
        this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
        this.presentStock = rData.data.totalStock;
        this.isLoading = false;
      } else {
        this.appService.createToast('Cant fetch purchase details', 'danger');
        this.isLoading = false;
      }
    });
  }

  loadSalesHistory(costSheetitem: any) {
    this.service.getItem_transaction_details_by_masterId({
      itemMasterId: this.itemMasterId,
      companyId: this.costSheetForm.value.companyId,
      page: this.filteredParamsSales.page - 1,
      size: this.filteredParamsSales.size
    }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.itemsLoad = false;
        const saleHistory = rData.data.saleHistory;
        this.totalRowsSO = saleHistory.totalElements;
        this.salesHistoryList = saleHistory.content.map((item: any) => ({
          ...item,
          customerName: item.salesorderCustomer.customerContactName
            ? item.salesorderCustomer.customerContactName
            : item.salesorderCustomer.customerCompanyName,
          salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
        }));
        this.salesTotal = rData.data.totalUnitCostSumSO;
      } else {
        this.appService.createToast('Cant fetch sales details', 'danger');
      }
    });
  }

  // togglePreviousHistoryModal(costSheetitem: any, index: number): void {
  //   this.selectedItem = costSheetitem.value;
  //   this.tab = 'purchase';
  //   this.isLoading = true;
  //   this.purchaseHistoryList = [];
  //   this.salesHistoryList = [];
  //   this.poHistory = true;
  //   this.service.getItem_transaction_details_by_masterId({
  //     "itemMasterId": costSheetitem.value.costsheetItemsId.itemasterId,
  //     "companyId": this.costSheetForm.value.companyId,
  //     "page": this.filteredParams.page - 1,
  //     "size": this.filteredParams.size
  //   }).subscribe((rData: any) => {
  //     if (rData.status === 'Success') {
  //       this.poHistory = false;
  //       const purchaseHistory = rData.data.purchaseHistory;
  //       const saleHistory = rData.data.saleHistory;
  //       this.totalRowsPO = rData.data.purchaseHistory.totalElements;
  //       this.purchaseTotal = rData.data.totalPurchaseCostSumPO
  //       this.salesTotal = rData.data.totalUnitCostSumSO
  //       this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
  //         return {
  //           ...item,
  //           supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
  //           costsheetNumber: this.capitalize(item.costsheetNumber),
  //           costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
  //         };
  //       });
  //       this.totalRowsSO = rData.data.saleHistory.totalElements;
  //       this.salesHistoryList = saleHistory.content.map((item: any) => {
  //         return {
  //           ...item,
  //           customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
  //           salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate)
  //         };
  //       });
  //       if (saleHistory.length == 0) {
  //         const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number; marginLimitEnd: number; marginType: number }) =>
  //           row.marginType === 1 &&
  //           this.selectedItem.costsheetItemsId.itemasterAverageprice >= row.marginLimitStart &&
  //           this.selectedItem.costsheetItemsId.itemasterAverageprice <= row.marginLimitEnd
  //         );
  //         if (filteredRow) {
  //           this.salesMargin = filteredRow.marginSales;
  //         } else {
  //           this.salesMargin = 0;
  //         }
  //       }
  //       this.isLoading = false;
  //       this.presentStock = rData.data.totalStock;
  //       if (this.costSheetForm.value.costsheetStatus == 0 || this.costSheetForm.value.costsheetStatus == 1) {
  //         this.newStock = parseFloat(costSheetitem.value.purchaseitemQuantity) + this.presentStock;
  //       } else {
  //         this.newStock = this.presentStock;
  //       }
  //       this.presentAvgcost = costSheetitem.value.costsheetItemsId.itemasterAverageprice ? (costSheetitem.value.costsheetItemsId.itemasterAverageprice).toFixed(2) : (0).toFixed(2);
  //       this.newAvgcost = parseFloat((((costSheetitem.value.costsheetItemsId.itemasterAverageprice * this.presentStock) +
  //         parseFloat(costSheetitem.value.costsheetItemLandedCost) * parseFloat(costSheetitem.value.purchaseitemQuantity)) / (this.presentStock + costSheetitem.value.purchaseitemQuantity)).toFixed(2));
  //       this.presentRSP = parseFloat((parseFloat(costSheetitem.value.costsheetItemsId.itemasterAverageprice) + (parseFloat(costSheetitem.value.costsheetItemsId.itemasterAverageprice) * parseFloat(this.salesMargin) / 100)).toFixed(2));
  //       // this.presentRSP = ((item.value.costsheetItemsId.itemasterAverageprice) * (parseFloat(this.salesMargin)) + (item.value.purchaseorderitemId.itemasterAverageprice)).toFixed(2);
  //       //this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin)) + this.newAvgcost).toFixed(2);
  //       this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin) / 100) + this.newAvgcost).toFixed(2);
  //       this.partnumber = costSheetitem.value.costsheetItemsId.itemasterNumber;
  //       this.brandname = costSheetitem.value.costsheetItemsId.itemasterBrandId.brandName;
  //       this.typename = costSheetitem.value.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode;
  //       this.salesHistoryList = saleHistory.content.map((item: any) => {
  //         return {
  //           ...item,
  //           customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
  //           salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate)
  //         };
  //       });
  //       this.PreviousHistoryModal.open();
  //     } else {
  //       this.isLoading = false;
  //       this.appService.createToast('Cant fetch details', 'danger');
  //     }
  //   });
  // }

  csTransactiontypeChange(trnType: any) {
    const purchaseOrder = {
      ...this.costSheetForm.value['costsheetPurchaseOrder'],
      purchaseorderTransactionType: Number(trnType)
    };
    this.costSheetForm.patchValue({
      'costsheetPurchaseOrder': purchaseOrder,
      'purchaseorderTransactionType': (trnType).toString()
    });
  }

  onSalesmanChange(salesManId: any) {
    const purchaseOrder = {
      ...this.costSheetForm.value['costsheetPurchaseOrder'],
      purchaseorderSalesmanId: Number(salesManId)
    };
    this.costSheetForm.patchValue({
      'costsheetPurchaseOrder': purchaseOrder,
      'costsheetSalesmanId': salesManId
    });
  }

  changeTab(tabName: any) {
    this.tab = tabName;
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.appService.createToast('Copied to clipboard!', 'success');
    }).catch(err => {
      this.appService.createToast('Failed to copy!', 'error');
      console.error('Error copying to clipboard:', err);
    });
  }

  onItemChange(event: any, index: number): void {
    const partNumber = event.target.value;
    if (this.previousValues !== partNumber) {
      this.previousValues = partNumber;
      this.searchSubject.next(partNumber);
    }
  }

  onPOItemChange(event: any, index: number, type: boolean): void {
    const selectedItemID = event.itemasterId;
    if (selectedItemID) {
      let itemMaster: any;
      let itemDetails = this.itemList.filter((item: any) => item.itemasterId === selectedItemID);
      if (itemDetails.length > 0) {
        itemMaster = itemDetails[0];
        this.processSalesItem(itemMaster, index, type);
      } else {
        this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
          itemMaster = fetchedItemMaster;
          if (itemMaster) {
            this.processSalesItem(itemMaster, index, type);
          } else {
          }
        });
      }
      if (type) {
        const itemaster = this.itemList.filter((item: any) => item.itemasterId === selectedItemID)[0];
        const costsheetItems = this.costSheetForm.get('costsheetItems') as FormArray;
        const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
        const vat = (1 * unitCost * parseFloat(this.vat) / 100).toFixed(2);
        costsheetItems.at(index).patchValue({
          purchaseorderitemId: itemaster,
          costsheetItemsId: itemaster,
          itemMasterNumber: itemaster.itemNumber,
          purchaseitembrand: '',
          purchaseitemValueId: '',
          purchaseitemUnitcost: 0,
          costsheetItemUnitcost: 0,
          purchaseitemVAT: 0.00,
          costsheetItemVAT: 0.00,
          costsheetItemUnitcostview: '0.00',
          costsheetItemVATView: '0.00',
          attributeList: []
        });
      }
    } else {
      const costsheetItems = this.costSheetForm.get('costsheetItems') as FormArray;
      costsheetItems.at(index).patchValue({
        purchaseorderitemId: null,
        costsheetItemsId: null,
        purchaseitembrand: '',
        purchaseitemValueId: '',
        purchaseitemUnitcost: 0,
        costsheetItemUnitcost: 0,
        purchaseitemVAT: 0.00,
        costsheetItemVAT: 0.00,
        costsheetItemUnitcostview: '0.00',
        costsheetItemVATView: '0.00',
        attributeList: []
      });
    }
  }

  processSalesItem(itemMaster: any, index: number, type: boolean) {
    if (type) {
      const salesItems = this.costSheetForm.get('costsheetItems') as FormArray;
      salesItems.at(index).patchValue({
        purchaseorderitemId: { iteminventoryId: "", itemMaster },
        costsheetItemsId: { iteminventoryId: "", itemMaster },
        itemMasterNumber: itemMaster.itemNumber,
        attributeList: [],
        purchaseitemName: itemMaster.itemasterName,
      });
    }
    this.itemasterService.getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.costSheetForm.value.companyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.brandList = rdata.data;
      }
    });
  }

  getItemDetails(itemasterId: any) {
    return this.itemasterService.getItemDetails({ itemasterId }).pipe(
      map((rData: any) => {
        if (rData.status == 'Success') {
          return rData.data;
        } else {
          return null;
        }
      })
    );
  }

  onBrandChange(brandId: any, index: any, partNumber: any) {
    const salesItems = this.costSheetForm.get('costsheetItems') as FormArray;
    salesItems.at(index).patchValue({
      purchaseitemUnitcost: 0,
      costsheetItemUnitcost: 0,
      purchaseitemVAT: 0,
      costsheetItemVAT: 0.00,
      costsheetItemUnitcostview: '0.00',
      costsheetItemVATView: '0.00',
      purchaseitemValueId: '',
      attributeList: []
    });
    let itemNumber = this.costSheetForm.get('costsheetItems')?.value.filter((item: any) => item.purchaseorderitem === partNumber && (item.attributeList == null || item.attributeList.length == 0))[0].purchaseorderitemId.itemasterNumber;
    if (brandId) {
      this.itemasterService.getItemTypeListByPartNumnberAndBrand({ partNumber: itemNumber, brandId: brandId, companyId: this.costSheetForm.value.costsheetPurchaseOrder?.purchaseorderCompany?.companyId }).subscribe((rdata: any) => {
        if (rdata.status === 'Success') {
          const outputsMap = new Map<number, { attributeId: number; attributeValueItems: any[] }>();
          rdata.data.forEach((item: { itemattributeParentId: { attributeId: number }; itemattributeValueId: { attributevalueId: number } }) => {
            const { itemattributeParentId, itemattributeValueId } = item;
            const existingAttribute = outputsMap.get(itemattributeParentId.attributeId);
            if (existingAttribute) {
              if (!existingAttribute.attributeValueItems.some(v => v.attributevalueId === itemattributeValueId.attributevalueId)) {
                existingAttribute.attributeValueItems.push(itemattributeValueId);
              }
            } else {
              outputsMap.set(itemattributeParentId.attributeId, {
                ...itemattributeParentId,
                attributeValueItems: [itemattributeValueId],
              });
            }
          });
          this.costsheetItems.controls[index].patchValue({
            attributeList: Array.from(outputsMap.values()),
            purchaseitemValueId: ''
          });
        }
      });
    } else {
      const salesItems = this.costSheetForm.get('costsheetItems') as FormArray;
      salesItems.at(index).patchValue({
        salesitembrand: '',
        attributeList: []
      });
    }
  }

  onCustomFieldValueChange(eachItem: any, attributeId: any, index: number) {
    const newItems = this.costSheetForm.value.costsheetItems;
    const i = newItems.findIndex((item: any) =>
      item.purchaseorderitem === eachItem.controls.purchaseorderitem.value &&
      item.purchaseitembrand === eachItem.controls.purchaseitembrand.value &&
      item.purchaseitemValueId === newItems[index].purchaseitemValueId
    );
    const Itemdupes = newItems.filter((item: any) =>
      item.purchaseorderitem === eachItem.controls.purchaseorderitem.value &&
      item.purchaseitembrand === eachItem.controls.purchaseitembrand.value &&
      item.purchaseitemValueId === newItems[index].purchaseitemValueId
    );
    const savedItems = this.savedPurchaseItems || [];
    const isDuplicateInSavedItems = savedItems.some((item: any) =>
      this.toUpperCase(item.costsheetItemsId.itemasterNumber) === this.toUpperCase(eachItem.value.purchaseorderitemId.itemasterNumber) &&
      item.purchaseorderitemId.itemasterBrandId.brandId === eachItem.value.purchaseitembrand &&
      item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId === eachItem.value.purchaseitemValueId
    );
    if (i === index && !isDuplicateInSavedItems && Itemdupes.length == 1) {
      let attributeDetails = this.attributeList.find((item: any) => item.attributeId === attributeId);
      attributeDetails.itemattributeParentId = { attributeId: attributeId };
      let attributevalueDetails = attributeDetails.attributeValueItems.find((item: any) => item.attributevalueId === newItems[index].purchaseitemValueId);
      attributeDetails.itemattributeValueId = { attributevalueId: newItems[index].purchaseitemValueId, "attributevalueContent": attributevalueDetails.attributevalueContent };
      let attrArray = [];
      attrArray.push(attributeDetails);
      const purchaseOrderItemIdControl = eachItem.get('purchaseorderitemId') as FormGroup;
      if (purchaseOrderItemIdControl) {
        purchaseOrderItemIdControl.patchValue({
          ...purchaseOrderItemIdControl.value,
          itemAttribute: attrArray,
        });
      }
      let temp_data = {
        "itemMasterId": eachItem.value.purchaseorderitemId.itemasterNumber,
        "itemBrandId": eachItem.value.purchaseitembrand,
        "itemUnitId": eachItem.value.purchaseorderitemId.itemUnitId,
        "attributeId": attributeId,
        "attributevalueId": newItems[index].purchaseitemValueId,
        "companyId": this.costSheetForm.value.costsheetPurchaseOrder.purchaseorderCompany.companyId
      };
      this.service.purchase_item_price(temp_data).subscribe((rData: any) => {
        if (rData.status === 'Success' && rData.data.length > 0) {
          let itemVat = (parseFloat(rData.data[0].itemasterAverageprice ? rData.data[0].itemasterAverageprice : 0) * parseFloat(this.vat) / 100).toFixed(2);
          const itemVatView = Number(this.formatPrice(Number(itemVat), this.pricestandardData['priceStandardName'], false));
          eachItem.patchValue({
            purchaseitemUnitcost: rData.data[0].itemasterAverageprice ? rData.data[0].itemasterAverageprice : 0,
            costsheetItemUnitcost: rData.data[0].itemasterAverageprice ? rData.data[0].itemasterAverageprice : 0,
            costsheetItemUnitcostview: rData.data[0].itemasterAverageprice ? this.formatPrice(Number(rData.data[0].itemasterAverageprice), this.pricestandardData['priceStandardName'], false) : '0.00',
            costsheetItemVATView: isNaN(itemVatView) ? 0.00 : itemVatView,
            costsheetItemVAT: itemVat ? itemVat : 0,
            purchaseitemVAT: itemVat ? itemVat : 0,
            newItemFlag: false
          });
          if (purchaseOrderItemIdControl) {
            purchaseOrderItemIdControl.patchValue({
              ...purchaseOrderItemIdControl.value,
              itemasterId: rData.data[0].itemasterId,
              itemasterAverageprice: rData.data[0].itemasterAverageprice,
              itemasterBaseprice: rData.data[0].itemasterBaseprice,
            });
          }
          this.totalCostCalculation();
        } else {
          eachItem.patchValue({
            purchaseitemUnitcost: 0,
            purchaseitemVAT: 0.00,
            newItemFlag: true,
            costsheetItemUnitcost: 0,
            costsheetItemVAT: 0.00,
            costsheetItemUnitcostview: '0.00',
            costsheetItemVATView: '0.00'
          });
          if (purchaseOrderItemIdControl) {
            purchaseOrderItemIdControl.patchValue({
              ...purchaseOrderItemIdControl.value,
              itemasterId: 0,
            });
          }
          this.totalCostCalculation();
        }
      });
    } else {
      this.appService.createToast('Duplicate Item Detected', 'warning');
      const costsheetItems = this.costSheetForm.get('costsheetItems') as FormArray;
      costsheetItems.at(index).patchValue({
        purchaseitemValueId: ''
      });
      this.totalCostCalculation();
    }
  }

  updateNetAmount() {
    const totalxpenseCost = this.expenseList.reduce((total, item) => {
      return parseFloat(total) + parseFloat(item.csexpenseCost);
    }, 0);
    const totalAmount = this.costsheetItems.controls.reduce((acc, control) => {
      const amountValue = parseFloat(control.get('costsheetItemUnitcost')?.value) * parseFloat(control.get('costsheetItemQuantity')?.value) || 0;
      return acc + amountValue;
    }, 0);
    const formattedTotalAmount = isNaN(totalAmount) ? 0 : totalAmount.toFixed(2);
    this.costSheetForm.get('costsheetTotal')?.setValue(formattedTotalAmount, { emitEvent: false });
    this.costSheetForm.get('costsheetTotalView')?.setValue(this.formatPrice(Number(formattedTotalAmount), this.pricestandardData['priceStandardName'], false), { emitEvent: false });
    let discount = this.costSheetForm.get('costsheetDiscountView')?.value;
    discount = discount === '' || !_isNumberValue(discount)
      ? ''
      : this.parseFormattedPrice(discount, this.pricestandardData['priceStandardName']);
    if (discount > totalAmount) {
      discount = totalAmount;
      this.costSheetForm.get('costsheetDiscount')?.setValue(discount.toFixed(2), { emitEvent: false });
      this.costSheetForm.get('costsheetDiscountView')?.setValue(this.formatPrice(Number(discount), this.pricestandardData['priceStandardName'], false), { emitEvent: false });
      this.appService.createToast('Discount cannot exceed the total amount.', 'warning');
    } else {
      this.costSheetForm.patchValue({
        costsheetDiscount: discount ? discount.toFixed(2) : 0,
        costsheetDiscountView: this.formatPrice(Number(discount), this.pricestandardData['priceStandardName'], false),
      }, { emitEvent: false });
    }
    const vat = ((totalAmount - discount) * parseFloat(this.vat) / 100).toFixed(2);
    this.costSheetForm.patchValue({
      'costsheetVAT': vat ? vat : 0,
      'costsheetVATView': vat ? this.formatPrice(Number(vat), this.pricestandardData['priceStandardName'], false) : '0.00'
    }, { emitEvent: false });
    const netAmount = (totalAmount + totalxpenseCost - discount) + parseFloat(vat);
    let advanceAmount = 0;
    if (this.costSheetForm.get('isAdvancerequired')?.value) {
      const advancePercentage = parseFloat(this.costSheetForm.get('advancePercentage')?.value) || 0;
      advanceAmount = (netAmount) * advancePercentage / 100;
    }
    const roundedOff = this.costSheetForm.get('purchaseorderRoundoff')?.value;
    let finalAmount: number;
    if (roundedOff === null || roundedOff === '' || roundedOff === '0.00') {
      finalAmount = netAmount;
    } else {
      finalAmount = netAmount - parseFloat(roundedOff);
    }
    this.costSheetForm.patchValue({
      expenseTotal: totalxpenseCost.toFixed(2),
      expenseTotalView: this.formatPrice(Number((totalxpenseCost).toFixed(2)), this.pricestandardData['priceStandardName'], false),
      finalNetAmountView: this.formatPrice(finalAmount, this.pricestandardData['priceStandardName'], false),
      costsheetNetAmount: netAmount.toFixed(2),
      costsheetAdvanceAmount: advanceAmount.toFixed(2),
      costsheetAdvanceAmountView: this.formatPrice(Number(advanceAmount), this.pricestandardData['priceStandardName'], false),
      costsheetNetAmountView: this.formatPrice(netAmount, this.pricestandardData['priceStandardName'], false),
    }, { emitEvent: false });
  }

  getPrinters() {
    if (typeof dymo === 'undefined' || !dymo.label || !dymo.label.framework) {
      console.error('DYMO SDK not loaded yet.');
      return [];
    }
    return dymo.label.framework.getPrinters();
  }

  printBarCode() {
    try {
      let data = this.barCodeItems.filter((item: any) => item.isSelected === true);
      if (data) {
        const labelXml = `<?xml version="1.0" encoding="utf-8"?>
<DesktopLabel Version="1">
  <DYMOLabel Version="4">
    <Description>DYMO Label</Description>
    <Orientation>Landscape</Orientation>
    <LabelName>Small1976411</LabelName>
    <InitialLength>0</InitialLength>
    <BorderStyle>SolidLine</BorderStyle>
    <DYMORect>
      <DYMOPoint>
        <X>0.09</X>
        <Y>0.056666665</Y>
      </DYMOPoint>
      <Size>
        <Width>1.9766666</Width>
        <Height>0.90333337</Height>
      </Size>
    </DYMORect>
    <BorderColor>
      <SolidColorBrush>
        <Color A="1" R="0" G="0" B="0"></Color>
      </SolidColorBrush>
    </BorderColor>
    <BorderThickness>1</BorderThickness>
    <Show_Border>False</Show_Border>
    <HasFixedLength>False</HasFixedLength>
    <FixedLengthValue>0</FixedLengthValue>
    <DynamicLayoutManager>
      <RotationBehavior>ClearObjects</RotationBehavior>
      <LabelObjects>
        <BarcodeObject>
          <Name>Barcode</Name>
          <Brushes>
            <BackgroundBrush>
              <SolidColorBrush>
                <Color A="1" R="1" G="1" B="1"></Color>
              </SolidColorBrush>
            </BackgroundBrush>
            <BorderBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BorderBrush>
            <StrokeBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </StrokeBrush>
            <FillBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </FillBrush>
          </Brushes>
          <Rotation>Rotation0</Rotation>
          <OutlineThickness>1</OutlineThickness>
          <IsOutlined>False</IsOutlined>
          <BorderStyle>SolidLine</BorderStyle>
          <Margin>
            <DYMOThickness Left="0" Top="0" Right="0" Bottom="0" />
          </Margin>
          <BarcodeFormat>Code128Auto</BarcodeFormat>
          <Data>
            <DataString>123</DataString>
          </Data>
          <HorizontalAlignment>Center</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <Size>AutoFit</Size>
          <TextPosition>None</TextPosition>
          <FontInfo>
            <FontName>Arial</FontName>
            <FontSize>12</FontSize>
            <IsBold>False</IsBold>
            <IsItalic>False</IsItalic>
            <IsUnderline>False</IsUnderline>
            <FontBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </FontBrush>
          </FontInfo>
          <ObjectLayout>
            <DYMOPoint>
              <X>0.19952302</X>
              <Y>0.22705624</Y>
            </DYMOPoint>
            <Size>
              <Width>1.7309539</Width>
              <Height>0.37102282</Height>
            </Size>
          </ObjectLayout>
        </BarcodeObject>
        <TextObject>
          <Name>TextBrand</Name>
          <Brushes>
            <BackgroundBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BackgroundBrush>
            <BorderBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BorderBrush>
            <StrokeBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </StrokeBrush>
            <FillBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </FillBrush>
          </Brushes>
          <Rotation>Rotation0</Rotation>
          <OutlineThickness>1</OutlineThickness>
          <IsOutlined>False</IsOutlined>
          <BorderStyle>SolidLine</BorderStyle>
          <Margin>
            <DYMOThickness Left="0" Top="0" Right="0" Bottom="0" />
          </Margin>
          <HorizontalAlignment>Left</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FitMode>AlwaysFit</FitMode>
          <IsVertical>False</IsVertical>
          <FormattedText>
            <FitMode>AlwaysFit</FitMode>
            <HorizontalAlignment>Left</HorizontalAlignment>
            <VerticalAlignment>Middle</VerticalAlignment>
            <IsVertical>False</IsVertical>
            <LineTextSpan>
              <TextSpan>
                <Text>Genuine Mercedes Benz</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>6.5</FontSize>
                  <IsBold>False</IsBold>
                  <IsItalic>False</IsItalic>
                  <IsUnderline>False</IsUnderline>
                  <FontBrush>
                    <SolidColorBrush>
                      <Color A="1" R="0" G="0" B="0"></Color>
                    </SolidColorBrush>
                  </FontBrush>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
          <ObjectLayout>
            <DYMOPoint>
              <X>0.19952299</X>
              <Y>0.8157927</Y>
            </DYMOPoint>
            <Size>
              <Width>1.0622593</Width>
              <Height>0.12500016</Height>
            </Size>
          </ObjectLayout>
        </TextObject>
        <TextObject>
          <Name>TextPartNumber</Name>
          <Brushes>
            <BackgroundBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BackgroundBrush>
            <BorderBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BorderBrush>
            <StrokeBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </StrokeBrush>
            <FillBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </FillBrush>
          </Brushes>
          <Rotation>Rotation0</Rotation>
          <OutlineThickness>1</OutlineThickness>
          <IsOutlined>False</IsOutlined>
          <BorderStyle>SolidLine</BorderStyle>
          <Margin>
            <DYMOThickness Left="0" Top="0" Right="0" Bottom="0" />
          </Margin>
          <HorizontalAlignment>Center</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FitMode>AlwaysFit</FitMode>
          <IsVertical>False</IsVertical>
          <FormattedText>
            <FitMode>AlwaysFit</FitMode>
            <HorizontalAlignment>Center</HorizontalAlignment>
            <VerticalAlignment>Middle</VerticalAlignment>
            <IsVertical>False</IsVertical>
            <LineTextSpan>
              <TextSpan>
                <Text>4637201903</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>11.2</FontSize>
                  <IsBold>True</IsBold>
                  <IsItalic>False</IsItalic>
                  <IsUnderline>False</IsUnderline>
                  <FontBrush>
                    <SolidColorBrush>
                      <Color A="1" R="0" G="0" B="0"></Color>
                    </SolidColorBrush>
                  </FontBrush>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
          <ObjectLayout>
            <DYMOPoint>
              <X>0.47948194</X>
              <Y>0.57623714</Y>
            </DYMOPoint>
            <Size>
              <Width>1.1710362</Width>
              <Height>0.20973228</Height>
            </Size>
          </ObjectLayout>
        </TextObject>
        <TextObject>
          <Name>TextType</Name>
          <Brushes>
            <BackgroundBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BackgroundBrush>
            <BorderBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BorderBrush>
            <StrokeBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </StrokeBrush>
            <FillBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </FillBrush>
          </Brushes>
          <Rotation>Rotation0</Rotation>
          <OutlineThickness>1</OutlineThickness>
          <IsOutlined>False</IsOutlined>
          <BorderStyle>SolidLine</BorderStyle>
          <Margin>
            <DYMOThickness Left="0" Top="0" Right="0" Bottom="0" />
          </Margin>
          <HorizontalAlignment>Right</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FitMode>None</FitMode>
          <IsVertical>False</IsVertical>
          <FormattedText>
            <FitMode>None</FitMode>
            <HorizontalAlignment>Right</HorizontalAlignment>
            <VerticalAlignment>Middle</VerticalAlignment>
            <IsVertical>False</IsVertical>
            <LineTextSpan>
              <TextSpan>
                <Text>New</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>4</FontSize>
                  <IsBold>False</IsBold>
                  <IsItalic>False</IsItalic>
                  <IsUnderline>False</IsUnderline>
                  <FontBrush>
                    <SolidColorBrush>
                      <Color A="1" R="0" G="0" B="0"></Color>
                    </SolidColorBrush>
                  </FontBrush>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
          <ObjectLayout>
            <DYMOPoint>
              <X>1.5232204</X>
              <Y>0.81579274</Y>
            </DYMOPoint>
            <Size>
              <Width>0.4072561</Width>
              <Height>0.12500004</Height>
            </Size>
          </ObjectLayout>
        </TextObject>
        <TextObject>
          <Name>Textcompany</Name>
          <Brushes>
            <BackgroundBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BackgroundBrush>
            <BorderBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </BorderBrush>
            <StrokeBrush>
              <SolidColorBrush>
                <Color A="1" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </StrokeBrush>
            <FillBrush>
              <SolidColorBrush>
                <Color A="0" R="0" G="0" B="0"></Color>
              </SolidColorBrush>
            </FillBrush>
          </Brushes>
          <Rotation>Rotation0</Rotation>
          <OutlineThickness>1</OutlineThickness>
          <IsOutlined>False</IsOutlined>
          <BorderStyle>SolidLine</BorderStyle>
          <Margin>
            <DYMOThickness Left="0" Top="0" Right="0" Bottom="0" />
          </Margin>
          <HorizontalAlignment>Center</HorizontalAlignment>
          <VerticalAlignment>Middle</VerticalAlignment>
          <FitMode>AlwaysFit</FitMode>
          <IsVertical>False</IsVertical>
          <FormattedText>
            <FitMode>AlwaysFit</FitMode>
            <HorizontalAlignment>Center</HorizontalAlignment>
            <VerticalAlignment>Middle</VerticalAlignment>
            <IsVertical>False</IsVertical>
            <LineTextSpan>
              <TextSpan>
                <Text>Naser Mohsin Auto Spare Parts</Text>
                <FontInfo>
                  <FontName>Segoe UI</FontName>
                  <FontSize>5</FontSize>
                  <IsBold>False</IsBold>
                  <IsItalic>False</IsItalic>
                  <IsUnderline>False</IsUnderline>
                  <FontBrush>
                    <SolidColorBrush>
                      <Color A="1" R="0" G="0" B="0"></Color>
                    </SolidColorBrush>
                  </FontBrush>
                </FontInfo>
              </TextSpan>
            </LineTextSpan>
          </FormattedText>
          <ObjectLayout>
            <DYMOPoint>
              <X>0.5708333</X>
              <Y>0.05666667</Y>
            </DYMOPoint>
            <Size>
              <Width>0.9883336</Width>
              <Height>0.125</Height>
            </Size>
          </ObjectLayout>
        </TextObject>
      </LabelObjects>
    </DynamicLayoutManager>
  </DYMOLabel>
  <LabelApplication>Blank</LabelApplication>
  <DataTable>
    <Columns></Columns>
    <Rows></Rows>
  </DataTable>
</DesktopLabel>`;
        // Open the label
        // const label = dymo.label.framework.openLabelXml(labelXml);
        // // Set dynamic data (for objects in XML)
        // label.setObjectText('Barcode', '12356321');
        // label.setObjectText('TextBrand', 'Genuine Audi');
        // label.setObjectText('TextPartNumber', '4637255501903');
        // label.setObjectText('TextType', 'New');
        // label.setObjectText('Textcompany', 'Naser Mohsin Auto Spare Parts');
        // Get available printers
        const printers = dymo.label.framework.getPrinters();
        if (printers.length === 0) {
          alert('No DYMO printers found. Ensure DLS is installed.');
          return;
        }
        // Select the first LabelWriter printer
        const printerName = printers.find((p: any) => p.printerType === 'LabelWriterPrinter')?.name || printers[0].name;
        const items = data || [];
        if (!items.length) {
          alert('No items to print. Please add items to the costsheet.');
          return;
        }
        const labelSetXml = `
  <LabelSet>
    ${items
            .map((part: any, index: number) => {
              // Ensure all fields are strings and provide fallbacks
              const barcode = String(part?.costsheetItemsId?.itemasterId ?? '0000');
              const brand = String(part?.costsheetItemsId?.itemasterBrandId?.brandName ?? 'NIL');
              const partNumber = String(part?.costsheetItemsId?.itemasterNumber ?? 'NIL');
              const type = String(
                part?.costsheetItemsId?.itemAttribute?.[0]?.itemattributeValueId?.attributevalueContent ?? 'NIL'
              );
              const company = String(this.costSheetForm.get('companyName')?.value ?? 'Naser Mohsin Auto Spare Parts LLC');
              // Get quantity (default 1 if not provided)
              const qty = Number(part?.costsheetItemQuantity ?? 1);
              // Validate barcode for Code128 (alphanumeric)
              if (!/^[A-Za-z0-9]*$/.test(barcode)) {
                console.warn(`Invalid barcode data for item ${index}: ${barcode}. Skipping.`);
                return '';
              }
              // Escape XML special characters
              const escapeXml = (value: string): string => {
                if (typeof value !== 'string') {
                  console.warn(`Non-string value detected: ${value}`);
                  return '';
                }
                return value
                  .replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;')
                  .replace(/'/g, '&apos;');
              };
              // Repeat label records based on quantity
              return Array.from({ length: qty })
                .map(() => {
                  return `
              <LabelRecord>
                <ObjectData Name="Barcode">${escapeXml(barcode)}</ObjectData>
                <ObjectData Name="TextBrand">${escapeXml(brand)}</ObjectData>
                <ObjectData Name="TextPartNumber">${escapeXml(partNumber)}</ObjectData>
                <ObjectData Name="TextType">${escapeXml(type)}</ObjectData>
                <ObjectData Name="Textcompany">${escapeXml(company)}</ObjectData>
              </LabelRecord>
            `;
                })
                .join('');
            })
            .filter(Boolean)
            .join('')}
  </LabelSet>`;
        dymo.label.framework.printLabelAsync(printerName, "", labelXml, labelSetXml);
        console.log("Generated LabelSet XML:", labelSetXml);
        console.log('Label printed successfully!');
      } else {
        this.appService.createToast('Please select atleast one item to print', 'warning');
      }
      //old working code
      // const labelSetXml = `
      //   <LabelSet>
      //     ${items
      //     .map((part: any, index: number) => {
      //       // Ensure all fields are strings and provide fallbacks
      //       const barcode = String(part?.costsheetItemsId?.itemasterId ?? '0000');
      //       const brand = String(part?.costsheetItemsId?.itemasterBrandId?.brandName ?? 'NIL');
      //       const partNumber = String(part?.costsheetItemsId?.itemasterNumber ?? 'NIL');
      //       const type = String(
      //         part?.costsheetItemsId?.itemAttribute?.[0]?.itemattributeValueId?.attributevalueContent ?? 'NIL'
      //       );
      //       const company = String(this.costSheetForm.get('companyName')?.value ?? 'Naser Mohsin Auto Spare Parts LLC');
      //       // Validate barcode for Code128 (alphanumeric)
      //       if (!/^[A-Za-z0-9]*$/.test(barcode)) {
      //         console.warn(`Invalid barcode data for item ${index}: ${barcode}. Skipping.`);
      //         return '';
      //       }
      //       // Escape XML special characters
      //       const escapeXml = (value: string): string => {
      //         if (typeof value !== 'string') {
      //           console.warn(`Non-string value detected: ${value}`);
      //           return '';
      //         }
      //         return value
      //           .replace(/&/g, '&amp;')
      //           .replace(/</g, '&lt;')
      //           .replace(/>/g, '&gt;')
      //           .replace(/"/g, '&quot;')
      //           .replace(/'/g, '&apos;');
      //       };
      //       return `
      //           <LabelRecord>
      //             <ObjectData Name="Barcode">${escapeXml(barcode)}</ObjectData>
      //             <ObjectData Name="TextBrand">${escapeXml(brand)}</ObjectData>
      //             <ObjectData Name="TextPartNumber">${escapeXml(partNumber)}</ObjectData>
      //             <ObjectData Name="TextType">${escapeXml(type)}</ObjectData>
      //             <ObjectData Name="Textcompany">${escapeXml(company)}</ObjectData>
      //           </LabelRecord>
      //         `;
      //     })
      //     .filter(Boolean)
      //     .join('')}
      //   </LabelSet>`;
      // dymo.label.framework.printLabelAsync(printerName, "", labelXml, labelSetXml);
    } catch (error) {
      console.error('DYMO Integration Error:', error);
    }
  }

  get totalWithVAT(): number {
    const total = Number(this.costSheetForm.get('costsheetTotal')?.value) || 0;
    const vat = Number(this.costSheetForm.get('costsheetVAT')?.value) || 0;
    return total + vat;
  }
}