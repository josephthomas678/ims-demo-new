import { Component, OnInit, ViewChild } from '@angular/core';
import { _isNumberValue } from '@angular/cdk/coercion';
import { FormArray, FormBuilder, FormGroup, Validators,AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
interface ClassInfo {
  icon: string;
  label: string;
  color: string;
}
@Component({
  selector: 'app-cost-sheet-create',
  templateUrl: './cost-sheet-create.component.html',
  styleUrls: ['./cost-sheet-create.component.css']
})
export class CostSheetCreateComponent implements OnInit {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal !: ModalComponent;
  @ViewChild('ExpenseModal') ExpenseModal !: ModalComponent;
  tab: string = 'purchase';
  expenseList: any[] = [];
  expenseTypeList: any = [];
  brandList: any[] = [];
  attributeList: any[] = [];
  itemList: any[] = [];
  pricestandardData: any = {};
  purchaseTypes: any[] = [];
  userList: any[] = [];
  salesMarginData: any = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  filteredBinList: any = [];
  finalcostsheetItems: any[] = [];
  previousValues: { [key: number]: string } = {};
  expenseParams !: FormGroup;
  costSheetForm!: FormGroup;
  searchSubject = new Subject<string>();
  isExpenseSubmitForm = false;
  isSubmitForm = false;
  is_btn_active: boolean = false
  purchaseId!: any;
  selectedItem: any;
  aisleList: any;
  isAdminApproval: boolean = false;
  poApprovalFlag: boolean = false;
  isLoading: boolean = true;
  supplierIscreditallowed: boolean = false;
  enterpress: boolean = false;
  purchaseSupplierCredit: string = '';
  search = '';
  bufferCost = 0;
  vat: any = .05;
  presentStock = 0;
  newStock = 0;
  presentAvgcost = 0.0;
  newAvgcost = 0.0;
  presentRSP = 0.0;
  newRSP = '0.0';
  averagePrice = 0.00;
  totalRowsPO: number = 0;
  totalRowsSO: number = 0;
  partnumber: string = '';
  brandname: string = '';
  typename: string = '';
  salesMargin: any = .05;
  supplierCreditLimit: any;
  supplierCreditLReached: any;
  savedPurchaseItems: any;
  purchaseTotal: any;
  salesTotal: any;
  selectedItemWrapper: any;
  purchasePagination = { page: 1, size: 10 };
  salesPagination = { page: 1, size: 10 };
  minInvoiceDate!: string;
  maxDate!: string;
  filteredParams = {
    page: 1,
    size: 10,
  };

  costsheetcols = [
    { field: 'purchaseorderitem', title: 'Part Number' },
    { field: 'purchaseitembrand', title: 'Brand' },
    { field: 'purchaseitemValue', title: 'Type' },
    { field: 'purchaseitemQuantity', title: 'Quantity', template: 'purchaseitemQuantity', headerClass: 'justify-start' },
    { field: 'purchaseitemUnitcost', title: 'Unit Price', template: 'purchaseitemUnitcost', headerClass: 'justify-start' },
    { field: 'purchaseitemSubTotal', title: 'Sub Total', template: 'purchaseitemSubTotal', headerClass: 'justify-start' },
    { field: 'costsheetItemVAT', title: 'VAT', template: 'costsheetItemVAT', headerClass: 'justify-start' },
    { field: 'amount', title: 'Total', template: 'amount', headerClass: 'justify-start' },
    { field: 'landingCost', title: 'Landing Cost', template: 'landingCost', headerClass: 'justify-start' },
  ];

  suppliercols = [
    { field: 'purchaseorderNumber', title: 'Added to Stock On' },
    { field: 'purchaseorderDate', title: 'FOB Cost' },
    { field: 'purchaseorderTotal', title: 'Landed Cost' },
  ];

  expensecols = [
    { field: 'expenseTypeName', title: 'Expense Type' },
    { field: 'csexpenseCost', title: 'Amount' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  purchaseHistorycols: any[] = [
    { field: 'costsheetNumber', title: 'Cost-Sheet No' },
    { field: 'supplierName', title: 'Vendor Name' },
    { field: 'costsheetUpdatedOn', title: 'Stock Date' },
    { field: 'costsheetItems', title: 'Qty', headerClass: 'rightHead', sort: false },
    { field: 'itemMasterFob', title: 'FOB Cost', headerClass: 'rightHead', sort: false },
    { field: 'costsheetItemLandedCost', title: 'Landed Cost', headerClass: 'rightHead', sort: false },
    { field: 'itemUnitCost', title: 'Unit Cost', headerClass: 'rightHead', sort: false },
  ];

  salesHistorycols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'salesorderInvoiceDate', title: 'Sale Date' },
    { field: 'customerName', title: 'Customer Name' },
    { field: 'salesItemQuantity', title: 'Quantity', headerClass: 'rightHead', sort: false },
    { field: 'salesItemUnitprice', title: 'Unit Price', headerClass: 'rightHead', sort: false },
    { field: 'salesItemNetprice', title: 'Net Price', headerClass: 'rightHead', sort: false },
  ];

  constructor(
    public fb: FormBuilder,
    private route: ActivatedRoute,
    private service: PostAuthService,
    private appService: AppService,
    public itemasterService: ItemMasterService,
    private router: Router
  ) {


    this.costSheetForm = this.fb.group({
      isCustomer: [false],
      isSalesman: [false],
      isAdvancerequired: [false],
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
      costsheetItems: this.fb.array([]),
      costsheetExpenses: [Object],
      costsheetNote: [''],
      costsheetTotal: ['0.00'],
      costsheetDiscount: ['0.00'],
      costsheetVAT: ['0.00'],
      costsheetNetAmount: ['0.00'],
      costsheetAdvanceAmount: ['0.00'],
      totalPurchaseCost: ['0.00'],
      supplierName: [''],
      supplierId: [''],
      supplierCountryCode: [''],
      supplierContactNumber: [''],
      supplierEmail: [''],
      supplierCreditType: [''],
      supplierCreditPeriod: [''],
      supplierCreditAvailable: [''],
      purchaseorderNumber: [''],
      purchaseorderType: [''],
      purchaseorderTransactionType: [''],
      purchaseorderReference: [''],
      costsheetStatus: [0],
      branchDetails: [Object],
      costsheetBranch: [Object],
      expenseTotal: [''],
      totalCostsheetAmount: [''],
      advancePercentage: [''],
      companyId: [''],
      purchaseorderRoundoff: ['0.00'],
      finalNetAmountView: ['0.00'],
      expenseTotalView: ['0.00'],
      costsheetVATView: ['0.00'],
      costsheetDiscountView: ['0.00'],
      costsheetTotalView: ['0.00'],
      costsheetNetAmountView: ['0.00'],
      costsheetAdvanceAmountView: ['0.00']
    });
    this.expenseParams = this.fb.group({
      expenseId: ['', [Validators.required]],
      csexpenseCost: ['', [Validators.required, Validators.maxLength(6)]],
      expenseDescription: ['',]
    });
    this.reset_form();
  }
// handleInvoiceDateValidation(): void {
//   const control = this.costSheetForm.get('costsheetSupplierInvoiceDate');

//   if (!control) return;

//   control.valueChanges.subscribe(value => {
//     if (!value) return;

//     const selectedDate = new Date(value);
//     selectedDate.setHours(0, 0, 0, 0);

//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const lastDayPrevMonth = new Date(
//       today.getFullYear(),
//       today.getMonth(),
//       0
//     );

//     const startBlockedDate = new Date(lastDayPrevMonth);
//     startBlockedDate.setDate(lastDayPrevMonth.getDate() - 2);

//     const isBlocked =
//       selectedDate >= startBlockedDate &&
//       selectedDate <= lastDayPrevMonth;

//     if (isBlocked) {
//       // 🔔 Optional warning (SweetAlert / toast)
// Swal.fire({
//   icon: "error",
//   title: "Warning...",
//   text: "Vendor Bill Date cannot be within the last 3 days of the previous month!",
//   footer: '<a href="#">Date has been reset to today?</a>'
// });


//       // 🔄 Reset to today (ISO format for date input)
//       const todayStr = today.toISOString().split('T')[0];

//       control.setValue(todayStr, { emitEvent: false });
//       control.markAsTouched();
//     }
//   });
// }

  ngOnInit(): void {
    // this.handleInvoiceDateValidation();
    const today = new Date();
      const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
    this.route.queryParams.subscribe(params => {
      this.purchaseId = Number(atob(atob(params['param'])));
    });
    if (this.purchaseId != 0) {
      this.getPurchaseDetailsById()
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
  }



  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  preventInvalidInputUnit(event: KeyboardEvent) {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    const isCtrlA = event.ctrlKey && event.key === 'a';
    const isCtrlC = event.ctrlKey && event.key === 'c';
    const isCtrlV = event.ctrlKey && event.key === 'v';
    const isCtrlX = event.ctrlKey && event.key === 'x';
    if (
      (!/^\d$/.test(event.key) && event.key !== '.' &&
        !allowedKeys.includes(event.key) &&
        !isCtrlA && !isCtrlC && !isCtrlV && !isCtrlX)
    ) {
      event.preventDefault();
    }
    const input = event.target as HTMLInputElement;
    if (event.key === '.' && input.value.includes('.')) {
      event.preventDefault();
    }
  }

  sanitizeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9.]/g, '');
    const parts = input.value.split('.');
    if (parts.length > 2) {
      input.value = parts[0] + '.' + parts.slice(1).join('');
    }
  }

  blockNonNumericPaste(event: ClipboardEvent): void {
    const pasteData = event.clipboardData?.getData('text') || '';
    if (!/^\d*\.?\d*$/.test(pasteData)) {
      event.preventDefault();
    }
  }

  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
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

  toggleExpenseModal() {
    this.reset_form();
    this.ExpenseModal.open();
  }

  reset_form() {
    this.isExpenseSubmitForm = this.isSubmitForm = false;
    this.expenseParams = this.fb.group({
      expenseId: ['', [Validators.required]],
      csexpenseCost: ['', [Validators.required]],
      expenseDescription: ['',]
    });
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

  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  copyToClipboard(text: string): void {
    console.log("------------text---------",text)
    navigator.clipboard.writeText(text).then(() => {
      this.appService.createToast('Copied to clipboard!', 'success');
    }).catch(err => {
      this.appService.createToast('Failed to copy!', 'error');
      console.error('Error copying to clipboard:', err);
    });
  }

  getDatasForPurchase(companyId: any, costsheetItems: any) {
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
        } else {
          this.isAdminApproval = false;
        }
        this.salesMarginData = rData.data.marginList;
        //To intialize pricestandardData value and then load costsheetItems.
        setTimeout(() => {
          if (this.pricestandardData) this.setCostSheetItems(costsheetItems)
        }, 1000);
      }
    });
  }

  getAllExpenseType() {
    this.service.expense_type_list().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.expenseTypeList = rData.data
      }
    });
  }

  getTaxingSchemeBycompanyId($event: any, supplierIsVAT: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vat = supplierIsVAT ? (parseFloat(rData.data.taxingRate) / 100) : 0;
      }
    });
  }

  loadInitialData(companyId: any) {
    this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: companyId, partNumber: "" }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.itemList = rdata.data.map((item: any) => {
          return {
            ...item,
            itemasterId: item.itemasterId,
            itemasterNumber: this.capitalize(item.itemasterNumber),
            itemasterNameView: this.capitalize(item.itemasterNumber) + '-' + this.capitalize(item.itemasterName),
            itemasterName: this.capitalize(item.itemasterName)

          };
        });
      }
    });
  }

  getSystemsettingsData(companyId: any) {
    this.service.get_settings_details({ companyId: companyId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        if (rData.data.settingsPoApproval != 0) {
          this.isAdminApproval = true;
          this.poApprovalFlag = true;
        }
        if (rData.data.settingsPoApproval == 0) {
          this.bufferCost = rData.data.settingsAllowedBuffer != null ? rData.data.settingsAllowedBuffer : 0;
        }
        this.salesMarginData = rData.data.marginList;
      }
    });
  }

  initCostSheetItem(): FormGroup {
    return this.fb.group({
      id: [''],
      purchaseorderitem: [''],
      purchaseitembrand: [''],
      purchaseitemtype: [''],
      itemMasterNumber:[''],
      purchaseitemQuantity: ['01'],
      purchaseitemUnitcost: ['0.00'],
      costsheetItemUnitcostview: [''],
      costsheetItemVAT: ['0.00'],
      amount: ['0.00'],
      attributeList: [],
      purchaseitemdeleteFlag:[false]
    });
  }

  get costsheetItems(): FormArray {
    return this.costSheetForm.get('costsheetItems') as FormArray;
  }

  getPurchaseDetailsById() {
    this.service.getAllPurchaseDetailsById({ purchaseId: this.purchaseId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.getTaxingSchemeBycompanyId(rData.data.purchaseorderCompany.companyId, rData.data.purchaseorderSupplier.supplierIsVAT);
        this.onBranchChange(rData.data.purchaseorderBranch);
        const purchaseNetAmount = parseFloat(
          (
            (rData.data.purchaseorderTotal || 0) +
            (rData.data.purchaseorderVAT || 0) -
            (rData.data.purchaseorderDiscount || 0)
          ).toFixed(2)
        );
        const advancePercentage = parseFloat(
          rData.data.purchaseorderType != null
            ? rData.data.purchaseorderType.purchaseTypePercentage
            : 0
        );
        const purchaseAdvanceAmount = (purchaseNetAmount * (advancePercentage / 100));
        let finalAmount: number;
        if (rData.data.purchaseorderRoundoff === null || rData.data.purchaseorderRoundoff === '' || rData.data.purchaseorderRoundoff === '0.00') {
          finalAmount = purchaseNetAmount;
        } else {
          finalAmount = purchaseNetAmount + rData.data.purchaseorderRoundoff;
        }
        if (rData.data.purchaseorderSupplier?.supplierIscreditallowed == true) {
          this.supplierIscreditallowed = rData.data.purchaseorderSupplier?.supplierIscreditallowed;
          this.supplierCreditLimit = (rData.data.purchaseorderSupplier?.supplierCreditLimit).toFixed(2);
          this.supplierCreditLReached = rData.data.purchaseorderSupplier?.supplierCreditLReached;
          this.purchaseSupplierCredit = rData.data.purchaseorderSupplier?.supplierCreditLReached == null ?
            rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) + " / " + rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) :
            (parseFloat(rData.data.purchaseorderSupplier?.supplierCreditLimit) - parseFloat(rData.data.purchaseorderSupplier?.supplierCreditLReached)).toFixed(2) + " / " + rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
        } else {
          this.purchaseSupplierCredit = "Not Allowed";
        }
        this.costSheetForm.patchValue({
          isCustomer: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsCustomerFlag : "false",
          isSalesman: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsSalesFlag : "false",
          isAdvancerequired: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsAdvanceFlag : "false",
          advancePercentage: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypePercentage : 0,
          purchaseorderId: rData.data.purchaseorderId,
          costsheetPurchaseOrder: rData.data,
          costsheetSalesmanId: rData.data.purchaseorderSalesmanId,
          costsheetNote: rData.data.purchaseorderNote,
          costsheetTotal: rData.data.purchaseorderTotal,
          costsheetDiscount: rData.data.purchaseorderDiscount,
          costsheetVAT: (rData.data.purchaseorderVAT).toFixed(2),
          customerName: rData.data.purchaseorderCustomer ? rData.data.purchaseorderCustomer.customerCompanyName : "",
          costsheetNetAmount: ((rData.data.purchaseorderTotal || 0) + (rData.data.purchaseorderVAT || 0) - (rData.data.purchaseorderDiscount || 0)).toFixed(2),
          totalPurchaseCost: ((rData.data.purchaseorderTotal || 0) + (rData.data.purchaseorderVAT || 0) - (rData.data.purchaseorderDiscount || 0)).toFixed(2),
          supplierId: rData.data.purchaseorderSupplier?.supplierId || '',
          supplierName: rData.data.purchaseorderSupplier != null ? rData.data.purchaseorderSupplier.supplierDisplayName : "",
          companyName: rData.data.purchaseorderCompany != null ? rData.data.purchaseorderCompany.companyName : "",
          branchName: rData.data.purchaseorderBranch != null ? rData.data.purchaseorderBranch.branchName : "",
          salesName: rData.data.purchaseorderSalesmanDetails != null ? rData.data.purchaseorderSalesmanDetails.userName : "",
          supplierCountryCode: rData.data.purchaseorderSupplier != null ? rData.data.purchaseorderSupplier.supplierCountryCode : "+971",
          supplierContactNumber: rData.data.purchaseorderSupplier != null ? rData.data.purchaseorderSupplier.supplierContactNumber : "",
          supplierEmail: rData.data.purchaseorderSupplier != null ? rData.data.purchaseorderSupplier.supplierEmail : "",
          purchaseorderNumber: this.capitalize(rData.data.purchaseorderNumber),
          purchaseorderType: rData.data.purchaseorderType.purchaseTypeName,
          purchaseorderTransactionType: rData.data.purchaseorderTransactionType,
          supplierCreditAvailable: this.purchaseSupplierCredit,
          purchaseorderReference: rData.data.purchaseorderReference,
          supplierCreditType: rData.data.purchaseorderReference,
          supplierCreditPeriod: rData.data.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.purchaseorderSupplier?.supplierPaymentTerms?.paymentTermsDueDays + " Days" : "-",
          branchDetails: rData.data.purchaseorderBranch,
          costsheetBranch: rData.data.purchaseorderBranch,
          purchaseorderDate: rData.data.purchaseorderDate,
          totalCostsheetAmount: ((rData.data.purchaseorderTotal || 0) + (rData.data.purchaseorderVAT || 0) - (rData.data.purchaseorderDiscount || 0)).toFixed(2),
          costsheetAdvanceAmount: (purchaseAdvanceAmount).toFixed(2),
          companyId: rData.data.purchaseorderCompany.companyId,
          purchaseorderRoundoff: rData.data.purchaseorderRoundoff,
          finalNetAmountView: finalAmount.toFixed(2),
        });
        console.log("Supplier ID set in form:", this.costSheetForm.value.supplierId);
        this.getDatasForPurchase(rData.data.purchaseorderCompany.companyId, rData.data.purchaseItems);
        this.setSalesmanName();
        this.getSystemsettingsData(rData.data.purchaseorderCompany.companyId);
      }
    });
  }

  setCostSheetItems(costsheetItems: any) {
    let i = 0;
    this.savedPurchaseItems = costsheetItems;
    this.savedPurchaseItems.forEach((item: {
      noofPurchases: number;
      purchaseitemId: any;
      purchaseorderitemId: {
        itemStockQuantity: any;
        itemasterAverageprice: any;
        itemasterUnitId: any;
        itemasterName: any; itemInventoryDetails: any; itemasterNumber: any; itemasterId: any; itemasterBrandId: { brandId: any; }; itemAttribute: { itemattributeValueId: { attributevalueId: any; }; }[];
      };
      purchaseitemQuantity: number; purchaseitemUnitcost: number; purchaseitemVAT: string;
    }, index: number) => {
      const outputArray: any[] = [];
      item.purchaseorderitemId.itemAttribute.forEach((attrItem: any) => {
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
        purchaseitemId: [item.purchaseitemId],
        purchaseorderitem: [item.purchaseorderitemId.itemasterId],
        itemMasterNumber: [item.purchaseorderitemId.itemasterNumber],
        purchaseitembrand: [item.purchaseorderitemId.itemasterBrandId.brandId],
        purchaseitemValueId: [item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId],
        purchaseorderitemId: [item.purchaseorderitemId],
        itemasterUnitId:[item?.purchaseorderitemId?.itemasterUnitId],
        costsheetItemRack: [item.purchaseorderitemId.itemInventoryDetails[0].iteminventoryRack ? item.purchaseorderitemId.itemInventoryDetails[0].iteminventoryRack : ''],
        costsheetItemIsle: [item.purchaseorderitemId.itemInventoryDetails[0].iteminventoryIsle ? item.purchaseorderitemId.itemInventoryDetails[0].iteminventoryIsle : ''],
        purchaseitemQuantity: [item.purchaseitemQuantity, Validators.required],
        costsheetItemQuantity: [item.purchaseitemQuantity, Validators.required],
        purchaseitemUnitcost: [item.purchaseitemUnitcost, Validators.required],
        costsheetItemUnitcost: [item.purchaseitemUnitcost.toFixed(2)],
        costsheetItemUnitcostview: this.pricestandardData['priceStandardName'] ? this.formatPrice(Number(item.purchaseitemUnitcost.toFixed(2)), this.pricestandardData['priceStandardName'], false) : item.purchaseitemUnitcost.toFixed(2),
        costsheetItemLandedCost: (item.purchaseitemUnitcost).toFixed(2),
        costsheetItemLandedCostview: this.pricestandardData['priceStandardName'] ? this.formatPrice(Number(item.purchaseitemUnitcost.toFixed(2)), this.pricestandardData['priceStandardName'], false) : item.purchaseitemUnitcost.toFixed(2),
        purchaseitemVAT: [item.purchaseitemVAT],
        costsheetItemVAT: [parseFloat(item.purchaseitemVAT)],
        costsheetItemVATView: [this.pricestandardData['priceStandardName'] ? this.formatPrice((Number(item.purchaseitemVAT)), this.pricestandardData['priceStandardName'], false) : item.purchaseitemVAT],
        amount: [((item.purchaseitemUnitcost * item.purchaseitemQuantity) + parseFloat(item.purchaseitemVAT)).toFixed(2)],
        amountView: [this.pricestandardData['priceStandardName'] ? this.formatPrice((Number(((item.purchaseitemUnitcost * item.purchaseitemQuantity) + parseFloat(item.purchaseitemVAT)).toFixed(2))), this.pricestandardData['priceStandardName'], false) : ((item.purchaseitemUnitcost * item.purchaseitemQuantity) + parseFloat(item.purchaseitemVAT)).toFixed(2)],
        costsheetItemsId: item.purchaseorderitemId,
        purchaseitemName: [item.purchaseorderitemId.itemasterName],
        attributeList: [outputArray],
        purchaseitemdeleteFlag:[false],
        costsheetItemdeleteFlag:[false],
        noofPurchases:[item.noofPurchases],
        currentAverageCost:[item.purchaseorderitemId.itemasterAverageprice],
        costsheetItemAveragePrice: item.purchaseorderitemId.itemasterAverageprice != null && item.noofPurchases > 0 ? ((item.purchaseitemUnitcost * item.purchaseitemQuantity) + (item.purchaseorderitemId.itemasterAverageprice * item.purchaseorderitemId.itemInventoryDetails[0]?.iteminventoryStockQuantity)) / (item.purchaseorderitemId.itemInventoryDetails[0]?.iteminventoryStockQuantity + item.purchaseitemQuantity).toFixed(2) : (item.purchaseitemUnitcost).toFixed(2),
        variance: parseFloat(
  (
    item.purchaseorderitemId.itemasterAverageprice != null &&
    item.noofPurchases > 0
      ? (
          (
            (item.purchaseitemUnitcost * item.purchaseitemQuantity) +
            (
              item.purchaseorderitemId.itemasterAverageprice *
              (item.purchaseorderitemId.itemInventoryDetails[0]?.iteminventoryStockQuantity || 0)
            )
          ) /
          (
            (item.purchaseorderitemId.itemInventoryDetails[0]?.iteminventoryStockQuantity || 0) +
            item.purchaseitemQuantity
          )
        ).toFixed(2)
      : item.purchaseitemUnitcost.toFixed(2)
  )
) - parseFloat(item.purchaseorderitemId.itemasterAverageprice || 0),
currentStock:item.purchaseorderitemId?.itemStockQuantity,
newStock:parseFloat(item.purchaseorderitemId?.itemStockQuantity)+item.purchaseitemQuantity


      }));
      this.validateaisleRack(this.costsheetItems.controls[i])
      i++;
      this.onPOItemChange(item.purchaseorderitemId, index, false);
    });
    this.itemList = costsheetItems.map((item: any) => {
      return {
        ...item.purchaseorderitemId,
        itemasterId: item.purchaseorderitemId.itemasterId,
        itemasterNumber: (item.purchaseorderitemId.itemasterNumber).toUpperCase(),
        unitName: " (" + this.capitalize(item.purchaseorderitemId.itemasterUnitId.unitName) + ")",
        itemUnitId: item.purchaseorderitemId.itemasterUnitId.unitID,
        itemasterNameView: this.capitalize(item.purchaseorderitemId.itemasterNumber) + '-' + this.capitalize(item.purchaseorderitemId.itemasterName),
      };
    });

    this.finalcostsheetItems = this.costsheetItems.value;
    this.costSheetForm.patchValue({
      finalNetAmountView: this.formatPrice(Number((this.costSheetForm.value.finalNetAmountView)), this.pricestandardData['priceStandardName'], false),
      costsheetVATView: this.formatPrice(Number((this.costSheetForm.value.costsheetVAT)), this.pricestandardData['priceStandardName'], false),
      costsheetDiscountView: this.formatPrice(Number((this.costSheetForm.value.costsheetDiscount)), this.pricestandardData['priceStandardName'], false),
      costsheetTotalView: this.formatPrice(Number((this.costSheetForm.value.costsheetTotal)), this.pricestandardData['priceStandardName'], false),
      costsheetNetAmountView: this.formatPrice(Number((this.costSheetForm.value.costsheetNetAmount)), this.pricestandardData['priceStandardName'], false),
      costsheetAdvanceAmountView: this.formatPrice(Number((this.costSheetForm.value.costsheetAdvanceAmount)), this.pricestandardData['priceStandardName'], false),
    })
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

  openPurchaseOrderPage(event: MouseEvent, poid: any) {
    event.preventDefault();
    const baseUrl = `${window.location.origin}/#/access-module/purchase/purchase-create`;
    const param = btoa(btoa(poid));
    const fullUrl = `${baseUrl}?param=${param}`;
    window.open(fullUrl, '_blank');
  }

  // changeServer(data: any) {
  //   if (this.tab.toLowerCase() === 'purchase') {
  //     this.purchasePagination.page = data.current_page;
  //     this.purchasePagination.size = data.pagesize;
  //     this.loadPurchaseHistory(this.selectedItemWrapper);
  //   } else if (this.tab.toLowerCase() === 'sales') {
  //     this.salesPagination.page = data.current_page;
  //     this.salesPagination.size = data.pagesize;
  //     this.loadSalesHistory(this.selectedItemWrapper);
  //   }
  // }

  togglePreviousHistoryModal(costSheetItem: any, index: number): void {
    this.selectedItem = costSheetItem.value;
    this.tab = 'purchase';
    this.isLoading = true;
    this.purchaseHistoryList = [];
    this.salesHistoryList = [];
    this.service.getItem_transaction_details_by_masterId({ "itemMasterId": this.selectedItem.costsheetItemsId.itemasterId, "companyId": this.costSheetForm.value.companyId, page: this.filteredParams.page - 1, size: this.filteredParams.size, }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
        const purchaseHistory = rData.data.purchaseHistory.content.filter((sheet: any) => sheet.costsheetItems.length>0);
        this.salesTotal = rData.data.totalUnitCostSumSO
        this.purchaseHistoryList = purchaseHistory.map((item: any) => {
          return {
            ...item,
            supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName || 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetInvoiceNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetApprovedDate),
            Qty: item.costsheetItems[0].costsheetItemQuantity,
            type: 0,
            referenceNo: item.costsheetSupplierInvoiceNumber
          };
        });
        rData.data.purchaseReturnHistory.content.map((item: any) => {
          let temp = {
            ...item,
            supplierName: item.costsheetReturnCostSheet?.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName || 'Unknown Supplier',
            costsheetNumber: this.capitalize(item.costsheetReturnInvoiceNumber),
            costsheetUpdatedOn: this.formatDate(item.costsheetReturnDate),
            Qty: -item.costsheetReturnItems[0].csReturnItemQuantity,
            type: 1,
            referenceNo: item.costsheetReturnCostSheet?.costsheetInvoiceNumber
          };
          this.purchaseHistoryList.push(temp);
        });
        this.salesHistoryList = rData.data.saleHistory.content.map((item: any) => {
          if (this.selectedItem.costsheetItemsId.itemasterAverageprice) {
            const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number; marginLimitEnd: number; marginType: number }) =>
              row.marginType === 1 &&
              this.selectedItem.costsheetItemsId.itemasterAverageprice >= row.marginLimitStart &&
              this.selectedItem.costsheetItemsId.itemasterAverageprice <= row.marginLimitEnd
            );
            this.salesMargin = filteredRow ? filteredRow.marginSales : 0;
          } else {
            const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number; marginLimitEnd: number; marginType: number }) =>
              row.marginType === 1 &&
              this.selectedItem.costsheetItemsId.itemasterBaseprice >= row.marginLimitStart &&
              this.selectedItem.costsheetItemsId.itemasterBaseprice <= row.marginLimitEnd
            );
            this.salesMargin = filteredRow ? filteredRow.marginSales : 1;
          }
          return {
            ...item,
            customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
            salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate)
          };
        });
        this.isLoading = false;
        if (rData.data.saleHistory.content.length == 0) {
          const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number; marginLimitEnd: number; marginType: number }) =>
            row.marginType === 1 &&
            this.selectedItem.costsheetItemsId.itemasterAverageprice >= row.marginLimitStart &&
            this.selectedItem.costsheetItemsId.itemasterAverageprice <= row.marginLimitEnd
          );
          this.salesMargin = filteredRow ? filteredRow.marginSales : 0;
        }
        this.presentStock = rData.data.totalStock;
        this.newStock = parseFloat(this.selectedItem.purchaseitemQuantity) + this.presentStock;
        this.presentAvgcost = this.selectedItem.costsheetItemsId.itemasterAverageprice ? (this.selectedItem.costsheetItemsId.itemasterAverageprice).toFixed(2) : (0).toFixed(2);
        // this.newAvgcost = parseFloat((((item.costsheetItemsId.itemasterAverageprice * this.presentStock) +
        // (item.costsheetItemLandedCost * item.purchaseitemQuantity)) / (this.presentStock + item.purchaseitemQuantity)).toFixed(2));
        this.newAvgcost = parseFloat((((this.selectedItem.costsheetItemsId.itemasterAverageprice * this.presentStock) +
          parseFloat(this.selectedItem.costsheetItemLandedCost) * parseFloat(this.selectedItem.purchaseitemQuantity)) / (this.presentStock + this.selectedItem.purchaseitemQuantity)).toFixed(2));
        this.presentRSP = parseFloat((parseFloat(this.selectedItem.costsheetItemsId.itemasterAverageprice) + (parseFloat(this.selectedItem.costsheetItemsId.itemasterAverageprice) * parseFloat(this.salesMargin) / 100)).toFixed(2));
        // this.presentRSP = ((item.value.costsheetItemsId.itemasterAverageprice) * (parseFloat(this.salesMargin)) + (item.value.purchaseorderitemId.itemasterAverageprice)).toFixed(2);
        this.newRSP = ((this.newAvgcost) * (parseFloat(this.salesMargin) / 100) + this.newAvgcost).toFixed(2);
        this.partnumber = this.selectedItem.costsheetItemsId.itemasterNumber;
        this.brandname = this.selectedItem.costsheetItemsId.itemasterBrandId.brandName;
        this.typename = this.selectedItem.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode;
        this.salesHistoryList = rData.data.saleHistory.content.map((item: any) => {
          return {
            ...item,
            customerName: item.salesorderCustomer.customerContactName ? item.salesorderCustomer.customerContactName : item.salesorderCustomer.customerCompanyName,
            salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate)
          };
        });
        this.PreviousHistoryModal.open();
      } else {
        this.isLoading = false;
        this.appService.createToast('Cant fetch details', 'danger');
      }
    });
  }

  addExpense() {
    this.isExpenseSubmitForm = true;
    if (!this.expenseParams.valid) return;
    this.is_btn_active = true;
    const expense = this.expenseTypeList.find(
      (item: any) => item.expenseTypeId === this.expenseParams.value.expenseId
    );
    if (expense) {
      const newExpense = {
        expenseTypeName: expense.expenseTypeName,
        csexpenseCost: this.expenseParams.value.csexpenseCost,
        csexpenseType: expense,
      };
      this.expenseList = [...this.expenseList, newExpense];
      this.expenseList = this.expenseList.map((expense, index) => ({
        ...expense,
        index: index + 1,
      }));
      this.ExpenseModal.close();
      this.totalCostCalculation();
      this.reset_form();
    }
    this.is_btn_active = false;
  }

  onCostChange(eachItem: any, i: number): void {
    console.log("--eachItem----------",eachItem.value);
    const index = this.costSheetForm.value.costsheetItems.findIndex((item: any) => item.purchaseorderitem === eachItem.controls.purchaseorderitem.value && item.purchaseitembrand == eachItem.controls.purchaseitembrand.value && item.purchaseitemValueId == this.costSheetForm.get('costsheetItems')?.value[i].purchaseitemValueId);
    if (index == i) {
      const quantity = eachItem.controls.costsheetItemQuantity.value;
      const unitCost = ((!(eachItem.controls.costsheetItemUnitcostview.value)) || (eachItem.controls.costsheetItemUnitcostview.value == '')) ? 0 : this.parseFormattedPrice(eachItem.controls.costsheetItemUnitcostview.value, this.pricestandardData['priceStandardName']);
      const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
      const amount = (quantity * unitCost + parseFloat(vat)).toFixed(2);
      this.costsheetItems.at(i).patchValue({
        costsheetItemLandedCost: unitCost,
        costsheetItemLandedCostview: this.formatPrice(Number(unitCost), this.pricestandardData['priceStandardName'], false),
        costsheetItemVAT: Number(vat),
        costsheetItemVATView: this.formatPrice(Number(vat), this.pricestandardData['priceStandardName'], false),
        amount: Number(amount),
        amountView: this.formatPrice(Number(amount), this.pricestandardData['priceStandardName'], false),
        costsheetItemUnitcost: unitCost,
        costsheetItemUnitcostview: this.formatPrice(Number(unitCost), this.pricestandardData['priceStandardName'], false),
        costsheetItemAveragePrice: eachItem.value.currentAverageCost != null && eachItem.value.noofPurchases > 0 ? ((unitCost * eachItem.value.purchaseitemQuantity) + (eachItem.value.currentAverageCost * eachItem.value.currentStock)) / (eachItem.value.currentStock + eachItem.value.purchaseitemQuantity).toFixed(2) : (unitCost).toFixed(2),
     variance:
  parseFloat(
    (
      eachItem.value.currentAverageCost != null &&
      eachItem.value.noofPurchases > 0
        ? (
            (
              (unitCost * eachItem.value.purchaseitemQuantity) +
              (
                eachItem.value.currentAverageCost *
                (eachItem.value.currentStock || 0)
              )
            ) /
            (
              (eachItem.value.currentStock || 0) +
              eachItem.value.purchaseitemQuantity
            )
          ).toFixed(2)
        : unitCost.toFixed(2)
    )
  ) - parseFloat(eachItem.value.currentAverageCost || 0)
      });
      const totalPurchase = this.costSheetForm.value.costsheetItems.reduce((total: number, item: any) => {
        return total + (item.costsheetItemQuantity * item.costsheetItemUnitcost);
      }, 0);
      const purchaseVAT = totalPurchase * parseFloat(this.vat);
      const purchaseNetAmount = totalPurchase + purchaseVAT - (this.costSheetForm.value.purchaseorderDiscount || 0);
      this.costSheetForm.patchValue({
        purchaseorderTotal: totalPurchase.toFixed(2),
        purchaseorderVAT: (purchaseVAT).toFixed(2),
        purchaseNetAmount: purchaseNetAmount.toFixed(2)
      });
      this.totalCostCalculation();
    } else {
      this.appService.createToast('Duplicate Item Detected', 'warning');
    }
  }

  totalCostCalculation() {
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
    const costsheetVAT = (costsheeTotal - this.costSheetForm.get('costsheetDiscount')?.value) * parseFloat(this.vat);
    costsheetItemsFormArray.controls.forEach((control, index) => {
      const purchaseitemQuantity = control.get('costsheetItemQuantity')?.value;
      const purchaseitemUnitcost = control.get('costsheetItemUnitcost')?.value;
      const totalunitcost = purchaseitemQuantity * purchaseitemUnitcost;
      const calculatedPercentage = totalcostSheet > 0 ? (totalunitcost * 100) / totalcostSheet : 0;
      const landedCost = (parseFloat(purchaseitemUnitcost) + ((totalxpenseCost * calculatedPercentage) / 100) / purchaseitemQuantity).toFixed(2);
      control.get('costsheetItemLandedCost')?.patchValue(landedCost !== 'Infinity' ? landedCost : '0.00');
    });
    TotalcostsheeAmount = totalcostSheet;
    const costsheetNetAmount = totalcostSheet + totalxpenseCost - (this.costSheetForm.get('costsheetDiscount')?.value || 0);
    this.costSheetForm.patchValue({
      expenseTotal: totalxpenseCost.toFixed(2),
      expenseTotalView: this.formatPrice(Number((totalxpenseCost).toFixed(2)), this.pricestandardData['priceStandardName'], false),
      costsheetTotal: costsheeTotal.toFixed(2),
      costsheetVAT: costsheetVAT.toFixed(2),
      costsheetNetAmount: (costsheetNetAmount + costsheetVAT).toFixed(2),
      totalCostsheetAmount: TotalcostsheeAmount.toFixed(2),
      finalNetAmountView: this.formatPrice(Number((costsheetNetAmount + costsheetVAT).toFixed(2)), this.pricestandardData['priceStandardName'], false),
      costsheetVATView: this.formatPrice(Number((costsheetVAT).toFixed(2)), this.pricestandardData['priceStandardName'], false),
      costsheetTotalView: this.formatPrice(Number((costsheeTotal).toFixed(2)), this.pricestandardData['priceStandardName'], false),
      costsheetNetAmountView: this.formatPrice(Number((costsheetNetAmount + costsheetVAT).toFixed(2)), this.pricestandardData['priceStandardName'], false),
    });
    if (!this.isAdminApproval) {
      if (this.bufferCost < totalxpenseCost) {
        this.isAdminApproval = true;
        this.appService.createToast('Total Expense is Exceeded from the allowed buffer need approval', 'warning');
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

  testFunction(status: any) {
    this.isSubmitForm = true;
    this.costSheetForm.patchValue({
      costsheetStatus: status
    });
  }

  saveCostSheet() {
    if (this.costSheetForm.valid) {
      let NetAmount = parseFloat(this.costSheetForm.value.finalNetAmountView.toString().replace(/,/g, '')) || 0;
      let creditLimit = parseFloat(this.supplierCreditLimit) || 0;
      let supplierCreditReached = parseFloat(this.supplierCreditLReached) || 0;
      let remainingCredit = supplierCreditReached ? (creditLimit - supplierCreditReached) : creditLimit;
      let formValue = this.costSheetForm.value;
      let finalNetAmount = formValue.expenseTotal ? (NetAmount - formValue.expenseTotal).toFixed(2) : NetAmount;
      if (formValue.purchaseorderTransactionType === 'Credit') {
        formValue.purchaseorderTransactionType = 0;
      } else if (formValue.purchaseorderTransactionType === 'Cash') {
        formValue.purchaseorderTransactionType = 1;
      }
      if (formValue.purchaseorderTransactionType != 1 && this.supplierIscreditallowed && Number(finalNetAmount) > Number(remainingCredit)) {
        this.appService.createToast('Credit Limit Exceeded', 'danger');
        return;
      }
      if (this.costSheetForm.value.supplierCreditAvailable)
        this.costSheetForm.patchValue({
          costsheetExpenses: this.expenseList
        })
        console.log("-------this.costSheetForm.value------",this.costSheetForm.value);

                        const purchaseItemsFormArray = this.costSheetForm.get('costsheetItems') as FormArray;
                        const itemsToPush = this.finalcostsheetItems.filter((item) => item.costsheetItemdeleteFlag === true);
                        itemsToPush.forEach((item) => {
                            const purchaseItemFormGroup = this.fb.group({
                                costsheetItemsId: [item.costsheetItemsId],
                                itemasterUnitId: [item.itemasterUnitId],
                                purchaseitembrand: [item.purchaseorderitemId.itemasterBrandId.brandId],
                                purchaseitemValueId: [item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId],
                                purchaseorderitemId: [item.purchaseorderitemId],
                                costsheetItemQuantity: [item.costsheetItemQuantity.toFixed(2), Validators.required],
                                costsheetItemUnitcost: [item.costsheetItemUnitcost, Validators.required],
                                costsheetItemVAT: [item.costsheetItemVAT != '0.00' ? item.costsheetItemVAT.toFixed(2) : 0.0],
                                costsheetItemdeleteFlag: [item.costsheetItemdeleteFlag],
                                costsheetItemLandedCost:[item.costsheetItemLandedCost]
                            });
                            purchaseItemsFormArray.push(purchaseItemFormGroup);
                        });
      this.service.cost_sheet_creation(this.costSheetForm.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.router.navigate(['/access-module/purchase/cost-sheet-list']);
          this.appService.createToast('Cost Sheet Send To Admin Approval Successfully', 'success');
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    } else {
      this.appService.createToast('Enter Required field', 'error');
    }
  }

  deleteExpense(expense: any) {
    Swal.fire({
      icon: 'warning',
      title: 'Are You Sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        const index = this.expenseList.findIndex((item: any) => item.index === expense.index);
        this.expenseList.splice(index, 1);
        this.expenseList = this.expenseList.map((expense, index) => ({
          ...expense,
          index: index + 1
        }));
        this.totalCostCalculation();
      }
    });
  }

  getSubTotal(item: any): string {
    const quantity = item.get('costsheetItemQuantity')?.value || 0;
    const unitCost = item.get('costsheetItemUnitcost')?.value || 0;
    const subTotal = this.formatPrice(Number((quantity * unitCost).toFixed(2)), this.pricestandardData['priceStandardName'], false);
    return subTotal
  }

  changeTab(tabName: any) {
    this.tab = tabName;
  }

  onBranchChange(branchDetails: any) {
    this.aisleList = branchDetails ? branchDetails.binLocations : [];
    this.aisleList = this.aisleList.map((item: any) => {
      let filteredBinList = [];
      const startNumber = Number(item.branchBinconfigStartNumber)
      const endNumber = Number(item.branchBinconfigEndNumber)
      filteredBinList = Array.from({ length: endNumber - startNumber + 1 }, (_, i) => startNumber + i);
      return {
        ...item,
        branchBinconfigId: item.branchBinconfigId,
        branchBinconfigIsleName: item.branchBinconfigIsleName,
        filteredBinList: filteredBinList
      };
    });
  }

  setIsle(index: any, value: any, item: any) {
    const aisle = this.aisleList.find((aisle: { branchBinconfigId: any; }) => aisle.branchBinconfigId === value);
    if (aisle) {
      this.filteredBinList[index] = aisle.filteredBinList;
      this.itemList[index]['costsheetItemIsle'] = aisle.branchBinconfigIsleName
      item.get('costsheetItemIsle')?.setValue(aisle.branchBinconfigIsleName);
    }
  }

  validateaisleRack(data: any) {
    if (data.controls.costsheetItemIsle.value) {
      data.controls.costsheetItemIsle.disable()
    }
    if (data.controls.costsheetItemRack.value) {
      data.controls.costsheetItemRack.disable()
    }
  }

  onDiscard() {
    Swal.fire({
      icon: 'warning',
      title: 'Discard this Costsheet?',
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
        console.log("--poitem change-------",itemaster);
        const costsheetItems = this.costSheetForm.get('costsheetItems') as FormArray;
        const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
        const vat = (1 * unitCost * parseFloat(this.vat) / 100).toFixed(2);
        costsheetItems.at(index).patchValue({
          purchaseorderitemId: itemaster,
          costsheetItemsId: itemaster,
          itemMasterNumber: itemaster.itemasterNumber,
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
      console.log("-------itemMaster-------",itemMaster)
      salesItems.at(index).patchValue({
        purchaseorderitemId: { iteminventoryId: "", itemMaster },
        costsheetItemsId: { iteminventoryId: "", itemMaster },
        itemMasterNumber: itemMaster.itemasterNumber,
        attributeList: [],
        purchaseitemName: itemMaster.itemasterName,
        itemasterUnitId:[itemMaster?.itemasterUnitId]
      });
      console.log("------cs itemsss--------",this.costsheetItems);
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

    let unit = salesItems.at(index).value?.purchaseorderitemId?.itemasterUnitId?.unitID;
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
      this.itemasterService.getItemTypeListByPartNumnberAndBrand({ partNumber: itemNumber, brandId: brandId, companyId: this.costSheetForm.value.costsheetPurchaseOrder?.purchaseorderCompany?.companyId, unitId: unit }).subscribe((rdata: any) => {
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
            purchaseitemValueId: '',
            costsheetItemQuantity: 1
          });
        }
      });
    } else {
      const salesItems = this.costSheetForm.get('costsheetItems') as FormArray;
      salesItems.at(index).patchValue({
        salesitembrand: '',
        attributeList: [],
        costsheetItemQuantity: ''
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
      this.toUpperCase(item.purchaseorderitemId.itemasterNumber) === this.toUpperCase(eachItem.value.purchaseorderitemId.itemasterNumber) &&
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
        "companyId": this.costSheetForm.value.companyId
      };
      this.service.purchase_item_price(temp_data).subscribe((rData: any) => {
        if (rData.status === 'Success' && rData.data.length > 0) {
          const avgPrice = rData.data[0].itemasterAverageprice ? rData.data[0].itemasterAverageprice : 0;
          let itemVat = (parseFloat(avgPrice) * parseFloat(this.vat) / 100).toFixed(2);
          const itemVatView = Number(this.formatPrice(Number(itemVat), this.pricestandardData['priceStandardName'], false));
          const amount = (Number(eachItem.value.costsheetItemQuantity) * Number(avgPrice) + Number(itemVat)).toFixed(2);
          eachItem.patchValue({
            purchaseitemUnitcost: avgPrice,
            purchaseitemVAT: itemVat ? itemVat : 0,
            newItemFlag: false,
            purchaseitemUnitcostView: avgPrice ? this.formatPrice(Number(avgPrice), this.pricestandardData['priceStandardName'], false) : '0.00',
            purchaseitemVATView: isNaN(itemVatView) ? 0.00 : itemVatView,
            costsheetItemUnitcost: avgPrice,
            costsheetItemUnitcostview: avgPrice ? this.formatPrice(Number(avgPrice), this.pricestandardData['priceStandardName'], false) : '0.00',
            costsheetItemVATView: isNaN(itemVatView) ? 0.00 : itemVatView,
            amount: Number(amount),
            amountView: this.formatPrice(Number(amount), this.pricestandardData['priceStandardName'], false),
          });
          if (purchaseOrderItemIdControl) {
            purchaseOrderItemIdControl.patchValue({
              ...purchaseOrderItemIdControl.value,
              itemasterId: rData.data[0].itemasterId,
              itemasterAverageprice: avgPrice,
              itemasterBaseprice: avgPrice,
            });
          }
          this.totalCostCalculation();
        } else {
          eachItem.patchValue({
            purchaseitemUnitcost: 0,
            purchaseitemVAT: 0.00,
            newItemFlag: true,
            purchaseitemVATView: '0.00',
            purchaseitemUnitcostView: '0.00',
            costsheetItemVATView: '0.00',
            costsheetItemUnitcostview: '0.00',
            amount: 0,
            amountView: '0.00'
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
    const totalAmount = this.costsheetItems.controls.reduce((acc, control) => {
      const amountValue = control.get('costsheetItemUnitcost')?.value && control.get('costsheetItemQuantity')?.value ? (parseFloat(control.get('costsheetItemUnitcost')?.value) * parseFloat(control.get('costsheetItemQuantity')?.value)) : 0;
      return acc + amountValue;
    }, 0);


console.log("-------totalAmount----------",totalAmount)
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
    const netAmount = (totalAmount - discount) + parseFloat(vat);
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
      finalNetAmountView: this.formatPrice(finalAmount, this.pricestandardData['priceStandardName'], false),
      costsheetNetAmount: netAmount.toFixed(2),
      costsheetAdvanceAmount: advanceAmount.toFixed(2),
      costsheetAdvanceAmountView: this.formatPrice(Number(advanceAmount), this.pricestandardData['priceStandardName'], false),
      costsheetNetAmountView: this.formatPrice(netAmount, this.pricestandardData['priceStandardName'], false),
    }, { emitEvent: false });
  }

  // checkInvoiceDuplicate() {
  //   let invoiceNumber = this.costSheetForm.value.costsheetSupplierInvoiceNumber;
  //   if (invoiceNumber) {
  //     this.service.checkInvoiceDuplicate({ invoiceNumber: invoiceNumber })
  //       .subscribe((duplicates: any[]) => {
  //         if (duplicates && duplicates.length > 0) {
  //           let duplicateList = duplicates.map(d =>
  //             `Invoice: ${d.costsheetSupplierInvoiceNumber} (Cost Sheet: ${d.costsheetNumber})`
  //           ).join('<\n>');
  //           Swal.fire({
  //             title: 'Duplicate Vendor Invoice Number Found',
  //             text: `The following vendor invoice number already exist:\n${duplicateList}\nDo you still want to continue?`,
  //             icon: 'warning',
  //             showCancelButton: true,
  //             confirmButtonText: 'Yes, Continue',
  //             cancelButtonText: 'Cancel',
  //             customClass: {
  //               popup: 'swal-wide' 
  //             }
  //           }).then((result) => {
  //             if (!result.isConfirmed) {
  //               this.costSheetForm.patchValue({ costsheetSupplierInvoiceNumber: '' });
  //             }
  //           });
  //         }
  //       });
  //   }
  // }

  checkInvoiceDuplicate() {
    let invoiceNumber = this.costSheetForm.value.costsheetSupplierInvoiceNumber;
    if (invoiceNumber) {
      this.service.checkInvoiceDuplicate({ invoiceNumber: invoiceNumber, supplierId: this.costSheetForm.value.supplierId })
        .subscribe((response: any) => {
          const duplicates = response?.data || [];
          if (duplicates && duplicates.length > 0) {

            let duplicateList = duplicates.map((d: any) =>
              `<div style="margin-bottom:6px;">
               Invoice: <b style="color:#0275d8;">${d.costsheetSupplierInvoiceNumber}</b><br>
               Cost Sheet: <b style="color:#0275d8;">${d.costsheetNumber}</b>
             </div>`
            ).join('');
            Swal.fire({
              title: 'Duplicate Vendor Invoice Number Found',
              html: `<p style="text-align:left;">The following vendor invoice number already exist:</p>
                   <div style="text-align:left;">${duplicateList}</div>
                   <p style="margin-top:10px;">Do you still want to continue?</p>`,
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Yes, Continue',
              cancelButtonText: 'Cancel',
              customClass: {
                popup: 'swal-wide'
              }
            }).then((result) => {
              if (!result.isConfirmed) {
                this.costSheetForm.patchValue({ costsheetSupplierInvoiceNumber: '' });
              }
            });
          }
        });
    }
  }

  onEnterpress(event: Event) {
    const keyboardEvent = event as KeyboardEvent;
    keyboardEvent.preventDefault();
    keyboardEvent.stopPropagation();
    this.enterpress = true;
    this.checkInvoiceDuplicate();
  }

  onBlurInvoice() {
    if (this.enterpress) {
      this.enterpress = false;
      return;
    }
    this.checkInvoiceDuplicate();
  }

      removePurchaseRow(item: any, index: number): void {

          if (item.value.purchaseorderitem != '') {
              Swal.fire({
                  icon: 'warning',
                  title: 'Are You Sure?',
                  text: "You won't be able to revert this!",
                  showCancelButton: true,
                  confirmButtonText: 'DELETE',
                  cancelButtonText: 'CANCEL',
                  reverseButtons: true,
                  padding: '2em',
                  customClass: {
                      popup: 'sweet-alert-popup',
                  },
              }).then((result) => {
                  if (result.value) {
                    console.log("------this.costsheetItems.controls-----------",this.costsheetItems.value)
                      if (this.costsheetItems.length > 1) {
                          if (item.value.purchaseitemId) {
                            
                              // let index = this.costsheetItems.value.findIndex((eachitem: { purchaseitemId: any; }) => eachitem.purchaseitemId == item.value.purchaseitemId);
                              let index1 = this.finalcostsheetItems.findIndex((eachitem) => eachitem.purchaseitemId == item.value.purchaseitemId);
                              // this.costsheetItems.value[index].costsheetItemdeleteFlag = true;
                              this.finalcostsheetItems[index1].costsheetItemdeleteFlag = true;
                          }
                          this.costsheetItems.removeAt(index);
                          this.updateNetAmount();
                      }
                  }
              });
          } else {
            console.log("----this.finalcostsheetItems----",this.finalcostsheetItems)
              if (this.costsheetItems.length > 1) {
                  if (item.value.purchaseitemId) {
                      let index = this.finalcostsheetItems.findIndex((eachitem) => eachitem.purchaseitemId == item.value.purchaseitemId);
                      this.finalcostsheetItems[index].costsheetItemdeleteFlag = true;
                  }
                  this.costsheetItems.removeAt(index);
                  this.updateNetAmount();
              }
          }
      }
  getClassInfo(cls: string | null | undefined): ClassInfo {

  if (!cls) {
    return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
  }

  const value = cls.toUpperCase();

  if (value === 'DEAD') {
    return { icon: '🔴', label: 'High Risk Stock', color: '#ef4444' };
  }
  if (value === 'NEW'){
    return { icon: '🟣', label: 'New Stock',color: 'rgb(28, 116, 143)' };
    }
  const green  = ['AF','BF','CF'];
  const yellow = ['AN','BN','CN'];
  const orange = ['AS','BS','CS'];

  if (green.includes(value)) {
    return { icon: '🟢', label: 'Core Stock', color: '#22c55e' };
  }

  if (yellow.includes(value)) {
    return { icon: '🔵', label: 'Controlled Stock', color: '#eab308' };
  }

  if (orange.includes(value)) {
    return { icon: '🟡', label: 'At-Risk Stock', color: '#f97316' };
  }

  return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
}
}