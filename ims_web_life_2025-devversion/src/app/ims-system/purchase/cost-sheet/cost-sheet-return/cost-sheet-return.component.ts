import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { debounceTime, Subject, switchMap } from 'rxjs';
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
  selector: 'app-cost-sheet-return',
  templateUrl: './cost-sheet-return.component.html',
  styleUrls: ['./cost-sheet-return.component.css']
})
export class CostSheetReturnComponent implements OnInit {

  costSheetReturnCreateForm!: FormGroup;
  supplierInvoiceList: any[] = [];
  previousValues: { [key: number]: string } = {};
  companyList: any[] = [];
  branchList: any[] = [];
  supplierList: any[] = [];
  userList: any[] = [];
  searchSubject = new Subject<string>();
  isCostsheetFlag = false;
  isAdminApproval = false;
  isSelectAll = false;
  isSubmitForm = false;
  costsheetId!: any;
  costsheetNumber: any;
  pricestandardData: any;
  minDate!: string;
  maxDate!: string;
  purchaseSupplierCredit: string = '';
  is_btn_active = false;
  vat: any = .05;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public itemasterService: ItemMasterService,
    private route: ActivatedRoute,
    private appService: AppService,
    private router: Router,
  ) {
    this.costSheetReturnCreateForm = this.fb.group({
      isCustomer: [false],
      isSalesman: [false],
      isAdvancerequired: [false],
      customerName: [''],
      salesName: [''],
      costsheetId: [''],
      purchaseorderId: [''],
      purchaseorderDate: [''],
      costsheetPurchaseOrder: [Object],
      costsheetSalesmanId: [''],
      csSupplierCreditAvailable: [''],
      csSupplierCreditPeriod: [''],
      costsheetSupplierInvoiceNumber: ['', [Validators.required]],
      costsheetSupplierInvoiceNumberview: [''],
      costsheetSupplierInvoiceDate: [new Date().toISOString().split('T')[0], [Validators.required]],
      costsheetReturnDate: [new Date().toISOString().split('T')[0], [Validators.required]],
      costsheetcreditInvoiceNumber: [''],
      costsheetItems: this.fb.array([]),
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
      costsheetNumber: [''],
      purchaseorderType: [''],
      purchaseorderReference: [''],
      advancePercentage: [''],
      costsheetStatus: [0],
      costsheetReturnStatus: [0],
      costsheetBranch: [Object],
      expenseTotal: [''],
      costsheetCompanyId: [''],
      costsheetCompany: [Object],
      costsheetBranchId: [''],
      branchName: [''],
      supplierAddress: [''],
      purchaseorderTransactionType: [''],
      purchaseorderdeliveryDate: [''],
      purchaseorderdeliveryAddress: [''],
      costsheetReturnTotal: [''],
      costsheetReturnVAT: [''],
      costsheetReturnNetAmount: [''],
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      let branches = JSON.parse(atob(atob(localStorage.getItem('userBranches') || '')));
      this.costSheetReturnCreateForm.patchValue({
        costsheetCompanyId: this.selectedCompanyId,
        costsheetCompany: branches[0]?.userBranchMasterId?.branchCompany,
        costsheetBranch: branches[0]
      });
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName,
        };
      });
      this.costSheetReturnCreateForm.patchValue({
        costsheetCompanyId: this.selectedCompanyId,
      });
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getDatasForPurchase(-1);
    }
  }

  ngOnInit(): void {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    this.getAllUserList()
    this.route.queryParams.subscribe(params => {
      this.costsheetId = Number(atob(atob(params['param'])));
      this.costsheetId ? this.onCostsheetNumberChange(this.costsheetId) : "";
    });
    if (this.costsheetId != 0) {
    } else {
      this.createPurchaseRow();
    }
    this.getAllCompanyList();
    this.searchSubject.pipe(
      debounceTime(300),
      switchMap(invoiceNumber => {
        return this.service.getCostsheetListByBranchId({
          branchId: this.costSheetReturnCreateForm.value.costsheetBranchId,
          invoiceNumber
        });
      })
    ).subscribe((rdata: any) => {
      if (rdata.status === 'Success') {
        this.supplierInvoiceList = rdata.data.map((sheet: any) => {
          return {
            ...sheet,
            costsheetId: sheet.costsheetId,
            costsheetSupplierInvoiceNumber: sheet.costsheetSupplierInvoiceNumber,
            supplierDisplayName: sheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName
          };
        });
      }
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

  getStandardPriceParams(item: any): string {
    const purchaseorderStandard = item ? item : 0;
    let formatedtotal = this.formatPrice(Number(purchaseorderStandard), this.pricestandardData['priceStandardName'], false);
    return formatedtotal;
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

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
      }
    });
  }

  getAllUserList() {
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
      }
    });
  }

  getTaxingSchemeBycompanyId($event: any, supplierIsVAT: any) {
    this.service.get_taxing_scheme_by_company({ "companyId": $event }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vat = parseFloat(rData.data.taxingRate) / 100;
        this.vat = supplierIsVAT ? (parseFloat(rData.data.taxingRate) / 100) : 0;
      }
    });
  }

  getAllCompanyList() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
      } else {
      }
    });
  }

  onCompanyChange($event: any) {
    if ($event) {
      if (this.userRoleLevel != 5) {
        const selectedCompany = this.companyList.find((comp) => comp.companyId == $event);
        this.costSheetReturnCreateForm.patchValue({ costsheetCompany: selectedCompany });
      }
      this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
        if (rData.status == "Success" && rData.data?.length > 0) {
          this.branchList = rData.data;
          if (this.userRoleLevel == 5) {
            this.costSheetReturnCreateForm.patchValue({ costsheetBranchId: this.selectedBranchId });
          }
        } else {
          this.appService.createToast('No Branch is created for the selected company', 'warning');
          this.branchList = [];
        }
      });
    }
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(branch => branch.branchId === $event);
    this.costSheetReturnCreateForm.patchValue({
      costsheetBranchId: $event, costsheetBranch: selectedBranch,
    });
  }

  onSupplierChange(event: any) {
    if (event) {
      const supplierData = this.supplierList.find((supplier: any) => supplier.supplierId === parseInt(event));
      this.costSheetReturnCreateForm.patchValue({
        purchaseSupplierId: event,
        purchaseorderSupplier: supplierData,
        purchaseSupplierContact: supplierData.supplierCountryCode + supplierData.supplierContactNumber,
        purchaseSupplierEmail: supplierData.supplierEmail,
        purchaseSupplierAddress: supplierData.supplierAddress,
        purchaseorderCurrency: supplierData.supplierCurrency
      });
    }
  }

  createPurchaseRow(): FormGroup {
    return this.fb.group({
      purchaseorderitem: [''],
      purchaseorderitemId: [Object],
      purchaseitemtype: ['', Validators.required],
      purchaseitembrand: ['', Validators.required],
      purchaseitemQuantity: ['', Validators.required],
      purchaseitemUnitcost: ['', Validators.required],
      purchaseitemTotalcost: [0.00],
      purchaseitemVAT: [0.00],
      amount: [{ value: 0, disabled: true }, Validators.required],
      itemasterName: ''
    });
  }

  addPurchaseRow() {
    this.costsheetItems.push(this.createPurchaseRow());
    this.onChanges();
  }

  onChanges(): void {
    this.costsheetItems.controls.forEach((control, index) => {
      const quantityControl = control.get('purchaseitemQuantity');
      const unitCostControl = control.get('purchaseitemUnitcost');
      quantityControl?.valueChanges.subscribe(() => {
        this.updateAmount(index);
      });
      unitCostControl?.valueChanges.subscribe(() => {
        this.updateAmount(index);
      });
    });
  }

  updateAmount(index: number) {
    const purchaseGroup = this.costsheetItems.at(index) as FormGroup;
    const quantity = purchaseGroup.get('purchaseitemQuantity')?.value || 0;
    const unitCost = purchaseGroup.get('purchaseitemUnitcost')?.value || 0;
    const amount = quantity * unitCost;
    purchaseGroup.get('amount')?.setValue(amount, { emitEvent: false });
    this.updateTotalAmount();
  }

  updateTotalAmount() {
    const totalAmount = this.costsheetItems.controls.reduce((acc, control) => {
      return acc + (control.get('amount')?.value || 0);
    }, 0);
    this.costSheetReturnCreateForm.get('purchaseorderTotal')?.setValue(totalAmount.toFixed(2), { emitEvent: false });
    this.updateVAT();
    this.updateNetAmount();
  }

  updateVAT() {
    const totalAmount = parseFloat(this.costSheetReturnCreateForm.get('purchaseorderTotal')?.value) || 0;
    const vat = totalAmount * 0.05;
    this.costSheetReturnCreateForm.get('purchaseorderVAT')?.setValue(vat.toFixed(2), { emitEvent: false });
  }

  // updateNetAmount() {
  //   const totalAmount = parseFloat(this.costSheetReturnCreateForm.get('purchaseorderTotal')?.value) || 0;
  //   const discount = parseFloat(this.costSheetReturnCreateForm.get('purchaseorderDiscount')?.value) || 0;
  //   const vat = parseFloat(this.costSheetReturnCreateForm.get('purchaseorderVAT')?.value) || 0;
  //   const netAmount = totalAmount - discount + vat;
  //   this.costSheetReturnCreateForm.get('purchaseNetAmount')?.setValue(netAmount.toFixed(2), { emitEvent: false });
  // }

  get costsheetItems(): FormArray {
    return this.costSheetReturnCreateForm.get('costsheetItems') as FormArray;
  }

  onCostChange(eachItem: any, i: number): void {
    const quantity = eachItem.controls.purchaseitemQuantity.value;
    const unitCost = eachItem.controls.purchaseitemUnitcost.value;
    const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
    const amount = (quantity * unitCost + parseFloat(vat)).toFixed(2);
    this.costsheetItems.at(i).patchValue({
      purchaseitemVAT: vat,
      amount: amount
    });
    this.updateNetAmount();
  }

  onItemChange($event: any): void {
    const InvoiceNumber = $event.target.value;
    if (this.previousValues !== InvoiceNumber) {
      this.previousValues = InvoiceNumber;
      this.searchSubject.next(InvoiceNumber);
    }
  }

  // onItemChange($event: any): void {
  //   const InvoiceNumber = $event.target.value;
  //   if (this.previousValues !== InvoiceNumber) {
  //     this.previousValues = InvoiceNumber;
  //     this.service.getCostsheetListByBranchId({ branchId: this.costSheetReturnCreateForm.value.costsheetBranchId, invoiceNumber: InvoiceNumber }).subscribe((rdata: any) => {
  //       if (rdata.status == 'Success') {
  //         this.supplierInvoiceList = rdata.data.map((sheet: any) => {
  //           return {
  //             ...sheet,
  //             costsheetId: sheet.costsheetId,
  //             costsheetSupplierInvoiceNumber: sheet.costsheetSupplierInvoiceNumber,
  //             supplierDisplayName: sheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName
  //           };
  //         });
  //       }
  //     });
  //   }
  // }

  openPurchaseOrderPage(event: MouseEvent, poid: any) {
    event.preventDefault();
    const baseUrl = `${window.location.origin}/#/access-module/purchase/purchase-create`;
    const param = btoa(btoa(poid));
    const fullUrl = `${baseUrl}?param=${param}`;
    window.open(fullUrl, '_blank');
  }

  onCostsheetNumberChange($event: any): void {
    const selectedItemID = $event;
    if (selectedItemID) {
      this.service.getAllCostsheetDetailsById({ costsheetId: selectedItemID, type: 1 }).subscribe((rData: any) => {
        if (rData) {
          this.costsheetItems.clear();
          this.costsheetNumber = rData.data.costsheetNumber;
          this.onCompanyChange(rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId);
          this.getTaxingSchemeBycompanyId(rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId, rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierIsVAT);
          if (rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierIscreditallowed == true) {
            this.purchaseSupplierCredit = rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached == null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) + " / " + rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) : (parseFloat(rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit) - parseFloat(rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLReached)).toFixed(2) + " / " + rData.data.costsheetPurchaseOrder.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
          } else {
            this.purchaseSupplierCredit = "Not Allowed";
          }
          this.costSheetReturnCreateForm.patchValue({
            costsheetCompanyId: rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId,
            costsheetBranchId: rData.data.costsheetBranch.branchId,
            companyId: rData.data.costsheetPurchaseOrder.purchaseorderCompany.companyId,
            branchName: rData.data.costsheetBranch.branchName,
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
            costsheetVAT: rData.data.costsheetVAT ? (rData.data.costsheetVAT).toFixed(2) : 0.00,
            csSupplierCreditAvailable: this.purchaseSupplierCredit,
            csSupplierCreditPeriod: rData.data.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierPaymentTerms != null ? rData.data.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierPaymentTerms.paymentTermsDueDays + " Days" : "-",
            customerName: rData.data.costsheetPurchaseOrder.purchaseorderCustomer ? rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerType === 1 ? rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerCompanyName : rData.data.costsheetPurchaseOrder.purchaseorderCustomer.customerContactName : "",
            costsheetSalesmanId: rData.data.costsheetPurchaseOrder.purchaseorderSalesmanId != null ? rData.data.costsheetPurchaseOrder.purchaseorderSalesmanId : 0,
            costsheetNetAmount: ((rData.data.costsheetTotal || 0) + (rData.data.costsheetVAT || 0) - (rData.data.costsheetDiscount || 0)).toFixed(2),
            totalPurchaseCost: ((rData.data.costsheetTotal || 0) + (rData.data.costsheetVAT || 0) - (rData.data.costsheetDiscount || 0)).toFixed(2),
            supplierName: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName : "",
            supplierCountryCode: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierCountryCode : "",
            supplierContactNumber: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierContactNumber : "",
            supplierEmail: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierEmail : "",
            supplierAddress: rData.data.costsheetPurchaseOrder.purchaseorderSupplier != null ? rData.data.costsheetPurchaseOrder.purchaseorderSupplier.supplierAddress : "",
            purchaseorderTransactionType: rData.data.costsheetPurchaseOrder?.purchaseorderTransactionType,
            purchaseorderNumber: this.capitalize(rData.data.costsheetPurchaseOrder.purchaseorderNumber),
            purchaseorderType: rData.data.costsheetPurchaseOrder.purchaseorderType != null ? rData.data.costsheetPurchaseOrder.purchaseorderType.purchaseTypeName : "",
            purchaseorderReference: rData.data.costsheetPurchaseOrder.purchaseorderReference,
            costsheetBranch: rData.data.costsheetBranch,
            costsheetNumber: rData.data.costsheetNumber,
            costsheetReturnStatus: rData.data.costsheetReturnStatus,
            purchaseorderdeliveryDate: rData.data.costsheetPurchaseOrder.purchaseorderdeliveryDate,
            purchaseorderDate: rData.data.costsheetPurchaseOrder != null ? rData.data.costsheetPurchaseOrder.purchaseorderDate : "",
            purchaseorderdeliveryAddress: rData.data.costsheetPurchaseOrder.purchaseorderdeliveryAddress,
          });
          rData.data.costsheetItems.forEach((item: {
            costsheetItemLandedCost: any;
            costsheetItemCreatedOn: any;
            costsheetItemUpdatedOn: any;
            costsheetItemReturnedQuantity: any;
            costsheetItemReturnQuantity: any;
            costsheetItemReturnVAT: any;
            costsheetItemReturnUnitcost: any; costsheetItemId: any; costsheetItems: any; costsheetItemsId: any; costsheetItemQuantity: any; costsheetItemUnitcost: any; costsheetItemVAT: any; purchaseitemCreatedBy: any; purchaseitemCreatedOn: any; purchaseitemUpdatedBy: any; purchaseitemUpdatedOn: any; purchaseitemdeleteFlag: any;
          }) => {
            this.costsheetItems.push(this.fb.group({
              costsheetItemId: [item.costsheetItemId],
              purchaseorderitemId: [item.costsheetItemsId],
              purchaseorderitem: [item.costsheetItemsId.itemasterNumber],
              purchaseitembrand: [item.costsheetItemsId.itemasterBrandId.brandName],
              purchaseitemtype: [item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueContent],
              purchaseitemValueId: [item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueId],
              purchaseitemQuantity: [item.costsheetItemQuantity],
              costsheetItemQuantity: [item.costsheetItemQuantity],
              purchaseitemUnitcost: item.costsheetItemUnitcost,
              purchaseitemTotalcost: [item.costsheetItemUnitcost * item.costsheetItemQuantity],
              costsheetItemUnitcost: item.costsheetItemUnitcost,
              costsheetItemReturnQuantity: item.costsheetItemReturnQuantity,
              costsheetItemReturnedQuantity: item.costsheetItemReturnedQuantity,
              costsheetItemReturnUnitcost: item.costsheetItemReturnUnitcost,
              costsheetItemReturnVAT: item.costsheetItemReturnVAT,
              costsheetItemReturnTotalVAT: (item.costsheetItemReturnVAT * item.costsheetItemReturnQuantity),
              itemreturnAmount: (item.costsheetItemReturnUnitcost * item.costsheetItemReturnQuantity).toFixed(2),
              costsheetItemLandedCost: item.costsheetItemLandedCost,
              purchaseitemVAT: (item.costsheetItemVAT).toFixed(2),
              costsheetItemVAT: (item.costsheetItemVAT).toFixed(2),
              amount: ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
              costsheetItemsId: item.costsheetItemsId,
              costsheetItemCreatedOn: item.costsheetItemCreatedOn,
              costsheetItemUpdatedOn: item.costsheetItemUpdatedOn,
              iteminventoryStockQuantity: item.costsheetItemsId ? item.costsheetItemsId.itemStockQuantity : 0,
              itemasterName: this.capitalize(item.costsheetItemsId.itemasterName),
            }));
          });
          // if (this.costSheetReturnCreateForm.value.costsheetSalesmanId && this.costSheetReturnCreateForm.value.costsheetSalesmanId !== 0) {
          //   const salesman = this.userList.find(user => user.id === this.costSheetReturnCreateForm.value.costsheetSalesmanId);
          //   if (salesman) {
          //     this.salesmanName = salesman.name;
          //   }
          // }
          this.isCostsheetFlag = true;
        }
      });
    }
  }

  // onReturnQuantityChange(item: any, index: number, event: KeyboardEvent | Event) {
  //   const inputElement = event.target as HTMLInputElement;
  //   if (event instanceof KeyboardEvent) {
  //     const allowedKeys = [
  //       'Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'
  //     ];
  //     const inputChar = event.key;
  //     if (
  //       allowedKeys.includes(inputChar) ||
  //       (event.ctrlKey && ['a', 'c', 'v', 'x'].includes(inputChar.toLowerCase()))
  //     ) {
  //       return;
  //     }
  //     if (
  //       !/^[0-9.]$/.test(inputChar) ||
  //       (inputChar === '.' && inputElement.value.includes('.'))
  //     ) {
  //       event.preventDefault();
  //     }
  //   }
  //   if (event instanceof Event) {
  //     let value = inputElement.value;
  //     const regex = /^\d+(\.\d{0,2})?$/;
  //     if (!regex.test(value)) {
  //       value = value.replace(/[^0-9.]/g, '');
  //       const decimalIndex = value.indexOf('.');
  //       if (decimalIndex >= 0) {
  //         value = value.substring(0, decimalIndex + 3);
  //       }
  //       inputElement.value = value;
  //     }
  //   }
  //   if ((parseFloat(item.purchaseitemQuantity)) >= parseFloat(item.costsheetItemReturnQuantity) + parseFloat(item.costsheetItemReturnedQuantity ? item.costsheetItemReturnedQuantity : 0)) {
  //     if (parseFloat(item.iteminventoryStockQuantity) >= parseFloat(item.costsheetItemReturnQuantity)) {
  //       const returnAmount = parseFloat(item.purchaseitemUnitcost) * parseFloat(item.costsheetItemReturnQuantity);
  //       this.costsheetItems.controls[index].patchValue({
  //         costsheetItemReturnUnitcost: item.purchaseitemUnitcost,
  //         costsheetItemReturnVAT: (item.purchaseitemVAT / item.purchaseitemQuantity).toFixed(2),
  //         itemreturnAmount: (returnAmount).toFixed(2),
  //         costsheetItemReturnTotalVAT: ((item.purchaseitemVAT / item.purchaseitemQuantity) * parseFloat(item.costsheetItemReturnQuantity)).toFixed(2)
  //       });
  //       this.isAdminApproval = true;
  //     } else {
  //       this.costsheetItems.controls[index].patchValue({
  //         costsheetItemReturnQuantity: '',
  //         itemreturnAmount: 0.00,
  //         costsheetItemReturnTotalVAT: 0.00
  //       });
  //       this.isAdminApproval = false;
  //       this.appService.createToast('Return quantity couldn\'t exceed the stock quantity', 'warning');
  //     }
  //   } else {
  //     this.costsheetItems.controls[index].patchValue({
  //       costsheetItemReturnQuantity: '',
  //       itemreturnAmount: 0.00,
  //       costsheetItemReturnTotalVAT: 0.00
  //     });
  //     this.isAdminApproval = false;
  //     this.appService.createToast('Return quantity couldn\'t exceed the purchased quantity', 'warning');
  //   }
  //   this.updateNetAmount();
  // }

  onReturnQuantityChange(item: any, index: number, event: KeyboardEvent | Event) {
    const inputElement = event.target as HTMLInputElement;
    if (event instanceof KeyboardEvent) {
      const allowedKeys = [
        'Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'
      ];
      const inputChar = event.key;
      if (
        allowedKeys.includes(inputChar) ||
        (event.ctrlKey && ['a', 'c', 'v', 'x'].includes(inputChar.toLowerCase()))
      ) {
        return;
      }
      if (
        !/^[0-9.]$/.test(inputChar) ||
        (inputChar === '.' && inputElement.value.includes('.'))
      ) {
        event.preventDefault();
      }
    }
    if (event instanceof Event) {
      let value = inputElement.value;
      const regex = /^\d+(\.\d{0,2})?$/;
      if (!regex.test(value)) {
        value = value.replace(/[^0-9.]/g, '');
        const decimalIndex = value.indexOf('.');
        if (decimalIndex >= 0) {
          value = value.substring(0, decimalIndex + 3);
        }
        inputElement.value = value;
      }
    }
    const returnQty = parseFloat(item.costsheetItemReturnQuantity) || 0;
    const returnedQty = parseFloat(item.costsheetItemReturnedQuantity) || 0;
    const purchaseQty = parseFloat(item.purchaseitemQuantity) || 0;
    const stockQty = parseFloat(item.iteminventoryStockQuantity) || 0;
    if (returnQty === 0) {
      this.costsheetItems.controls[index].patchValue({
        itemreturnAmount: 0.00,
        costsheetItemReturnTotalVAT: 0.00
      });
      this.isAdminApproval = false;
      this.updateNetAmount();
      return;
    }
    if (purchaseQty >= returnQty + returnedQty) {
      if (stockQty >= returnQty) {
        console.log("-----item.purchaseitemVAT-----",item.purchaseitemVAT)
        console.log("-----item.costsheetItemReturnVAT-----",item.costsheetItemReturnVAT)
        const returnAmount = parseFloat(item.purchaseitemUnitcost) * returnQty;
        this.costsheetItems.controls[index].patchValue({
          costsheetItemReturnUnitcost: item.purchaseitemUnitcost,
          costsheetItemReturnVAT: (item.purchaseitemVAT / item.purchaseitemQuantity).toFixed(2),
          itemreturnAmount: returnAmount.toFixed(2),
          costsheetItemReturnTotalVAT: ((item.purchaseitemVAT / item.purchaseitemQuantity) * returnQty).toFixed(2)
        });
        this.isAdminApproval = true;
      } else {
        this.costsheetItems.controls[index].patchValue({
          costsheetItemReturnQuantity: '',
          itemreturnAmount: 0.00,
          costsheetItemReturnTotalVAT: 0.00
        });
        this.isAdminApproval = false;
        this.appService.createToast('Return quantity couldn\'t exceed the stock quantity', 'warning');
      }
    } else {
      this.costsheetItems.controls[index].patchValue({
        costsheetItemReturnQuantity: '',
        itemreturnAmount: 0.00,
        costsheetItemReturnTotalVAT: 0.00
      });
      this.isAdminApproval = false;
      this.appService.createToast('Return quantity couldn\'t exceed the purchased quantity', 'warning');
    }
    this.updateNetAmount();
  }

  updateNetAmount() {
    const totalAmount = this.costsheetItems.controls.reduce((acc, control) => {
      const amountValue = parseFloat(control.get('costsheetItemReturnUnitcost')?.value) * parseFloat(control.get('costsheetItemReturnQuantity')?.value) || 0;
      return acc + amountValue;
    }, 0);
    // const formattedTotalAmount = isNaN(totalAmount) ? 0 : totalAmount.toFixed(2);
    // this.costSheetReturnCreateForm.get('costsheetReturnTotal')?.setValue(formattedTotalAmount, { emitEvent: false });
    const vat = (totalAmount * parseFloat(this.vat)).toFixed(2);
    // this.costSheetReturnCreateForm.get('costsheetReturnVAT')?.setValue(vat, { emitEvent: false });
    const netAmount = totalAmount + parseFloat(vat);
    this.costSheetReturnCreateForm.patchValue({
      costsheetReturnTotal: totalAmount.toFixed(2),
      costsheetReturnVAT: vat,
      costsheetReturnNetAmount: (netAmount).toFixed(2),
    });
  }

  submitCostsheetReturn(event: any) {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    this.costSheetReturnCreateForm.patchValue({
      costsheetReturnStatus: event,
    });
    this.service.submitCostsheetReturn(this.costSheetReturnCreateForm.value).subscribe((costsheetData: any) => {
      if (costsheetData.statusCode == 200 && costsheetData.status === 'Success') {
        this.router.navigate(['/access-module/purchase/cost-sheet-return-list']);
        this.appService.createToast('Cost Sheet Return Send to Admin Approval Successfully', 'success');
      } else if (costsheetData.statusCode == 201 && costsheetData.status === 'Success') {
        this.appService.createToast('Stock quantity exceeds. Please check the Item Stock before return', 'error');
        this.is_btn_active = false;
      } else if (costsheetData.statusCode === 1008) {
        this.appService.createToast('Enter Required field', 'error');
        this.is_btn_active = false;
      }
    });
  }

  onDiscard() {
    Swal.fire({
      icon: 'warning',
      title: 'Discard this Cost Sheet Return?',
      text: "The changes may not be saved and redirect to cost sheet return list. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'DISCARD',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      }
    }).then((result) => {
      if (result.value) {
        this.router.navigate(['/access-module/purchase/cost-sheet-return-list']);
      }
    })
  }

  updateCostsheetReturn(status: any) {
    this.costsheetItems.controls[0].patchValue({
      status: status,
    });
    this.service.updateCostsheetReturn(this.costsheetItems.value).subscribe((costsheetData: any) => {
      if (costsheetData.status === 'Success') {
        this.router.navigate(['/access-module/purchase/cost-sheet-return-list']);
        this.appService.createToast('Cost Sheet Returned Successfully', 'success');
      } else if (costsheetData.statusCode === 1008) {
        this.appService.createToast('Enter Required field', 'error');
      }
    });
  }

  // oncheckboxChange(event: any) {
  //   if (event.target.checked) {
  //     this.costsheetItems.controls.forEach((control, index) => {
  //       this.costsheetItems.controls[index].patchValue({
  //         costsheetItemReturnUnitcost: control.get('costsheetItemUnitcost')?.value,
  //         // costsheetItemReturnVAT: (control.get('costsheetItemReturnTotalVAT')?.value / parseFloat(control.get('purchaseitemQuantity')?.value) - parseFloat(control.get('costsheetItemReturnedQuantity')?.value)).toFixed(2),
  //         costsheetItemReturnVAT: (parseFloat(control.get('purchaseitemVAT')?.value) / parseFloat(control.get('purchaseitemQuantity')?.value)).toFixed(2),
  //         costsheetItemReturnQuantity: parseFloat(control.get('purchaseitemQuantity')?.value) - parseFloat(control.get('costsheetItemReturnedQuantity')?.value),
  //         itemreturnAmount: (control.get('costsheetItemUnitcost')?.value) * parseFloat(control.get('purchaseitemQuantity')?.value) - parseFloat(control.get('costsheetItemReturnedQuantity')?.value),
  //         costsheetItemReturnTotalVAT: (control.get('costsheetItemVAT')?.value / control.get('costsheetItemQuantity')?.value) * (parseFloat(control.get('purchaseitemQuantity')?.value) - parseFloat(control.get('costsheetItemReturnedQuantity')?.value))
  //       });
  //     });
  //     this.isAdminApproval = true;
  //   } else {
  //     this.costsheetItems.controls.forEach((control, index) => {
  //       this.costsheetItems.controls[index].patchValue({
  //         costsheetItemReturnQuantity: '',
  //         itemreturnAmount: 0.00,
  //         costsheetItemReturnTotalVAT: 0.00
  //       });
  //     });
  //     this.isAdminApproval = false;
  //   }
  //   this.updateNetAmount();
  // }

  oncheckboxChange(event: any) {
  const safeNumber = (value: any, defaultVal = 0) => {
    const num = parseFloat(value);
    return isNaN(num) ? defaultVal : num;
  };
let outofStockItems: any[] = [];
  if (event.target.checked) {
    
    this.costsheetItems.controls.forEach((control) => {
      const unitCost = safeNumber(control.get('costsheetItemUnitcost')?.value);
      const quantity = safeNumber(control.get('purchaseitemQuantity')?.value);
      const returnedQty = safeNumber(control.get('costsheetItemReturnedQuantity')?.value);
      const vat = safeNumber(control.get('purchaseitemVAT')?.value);
      const itemVAT = safeNumber(control.get('purchaseitemVAT')?.value);
      const itemQty = safeNumber(control.get('costsheetItemQuantity')?.value);

      const remainingQty = quantity - returnedQty;
      if(remainingQty>safeNumber(control.get('iteminventoryStockQuantity')?.value)){
        this.appService.createToast('Return quantity couldn\'t exceed the stock quantity', 'warning');
        outofStockItems.push({"partNumber":control.value?.purchaseorderitem,"brand":control.value?.purchaseitembrand,"type":control.value?.purchaseitemtype,"stock":control.value?.iteminventoryStockQuantity,"itemasterName":control.value?.itemasterName})
        return;
      }
      const vatPerUnit = remainingQty > 0 && quantity > 0 ? vat / quantity : 0;
      const totalVAT = itemQty > 0 ? (itemVAT / itemQty) * remainingQty : 0;
      const totalAmount = unitCost * remainingQty;

      control.patchValue({
        costsheetItemReturnUnitcost: unitCost,
        costsheetItemReturnVAT: vatPerUnit.toFixed(2),
        costsheetItemReturnQuantity: remainingQty,
        itemreturnAmount: totalAmount.toFixed(2),
        costsheetItemReturnTotalVAT: totalVAT.toFixed(2)
      });
    });

    this.isAdminApproval = true;
  } else {
    this.costsheetItems.controls.forEach((control) => {
      control.patchValue({
        costsheetItemReturnQuantity: '',
        itemreturnAmount: 0.00,
        costsheetItemReturnTotalVAT: 0.00
      });
    });
    this.isAdminApproval = false;
  }
 

              if (outofStockItems && outofStockItems.length > 0) {
    
                let duplicateList = outofStockItems.map((d: any) => `
  <div style="
    border: 1px solid #dee2e6;
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 8px;
    background-color: #f8f9fa;
    font-size: 13px;
    line-height: 1.5;
  ">
    <div><strong style="color:#495057;">Part Number:</strong> <span style="color:#0275d8;">${d.partNumber}</span></div>
    <div><strong style="color:#495057;">Brand:</strong> <span style="color:#0275d8;">${d.brand}</span></div>
    <div><strong style="color:#495057;">Type:</strong> <span style="color:#0275d8;">${d.type}</span></div>
    <div><strong style="color:#495057;">Current Stock:</strong> <span style="color:#dc3545; font-weight:600;">${d.stock}</span></div>
  </div>
`).join('');

Swal.fire({
  title: 'Stock quantity exceeds the return quantity',
  html: `
    <p style="text-align:left; margin-bottom:6px;">
      The following items have insufficient stock:
    </p>
    <div style="text-align:left;">${duplicateList}</div>
    <p style="margin-top:10px;">Do you still want to continue?</p>
  `,
  icon: 'warning',
  showCancelButton: true,
  confirmButtonText: 'Yes, Continue',
  cancelButtonText: 'Cancel',
  customClass: { popup: 'swal-wide' }
}).then((result) => {
  if (!result.isConfirmed) {
    // this.costSheetForm.patchValue({ costsheetSupplierInvoiceNumber: '' });
  }
});

              }

  
  this.updateNetAmount();
}

  getClassInfo(cls: string | null | undefined): ClassInfo {

  if (!cls) {
    return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
  }

  const value = cls.toUpperCase();

  if (value === 'DEAD') {
    return { icon: '🔴', label: 'High Risk Stock', color: '#ef4444' };
  }

  const green  = ['AF','BF','CF'];
  const yellow = ['AN','BN','CN'];
  const orange = ['AS','BS','CS'];

  if (green.includes(value)) {
    return { icon: '🟢', label: 'Core Stock', color: '#22c55e' };
  }

  if (yellow.includes(value)) {
    return { icon: '🟡', label: 'Controlled Stock', color: '#eab308' };
  }

  if (orange.includes(value)) {
    return { icon: '🟠', label: 'At-Risk Stock', color: '#f97316' };
  }

  return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
}
}